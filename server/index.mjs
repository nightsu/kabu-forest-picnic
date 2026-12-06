import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { loadConfig, loadEnvFiles } from './config.mjs';
import { createLimiter } from './limiter.mjs';
import { createTtsService, TtsHttpError } from './ttsService.mjs';
import { validateChildName } from './validate.mjs';
import { loadVoiceCatalog } from './voiceCatalog.mjs';
import { DEFAULT_CHILD_NAME } from './voiceProfiles.mjs';

function getClientIp(req, trustProxy) {
  if (trustProxy) {
    const realIp = req.headers['x-real-ip'];
    if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.trim()) {
      return forwarded.split(',')[0].trim();
    }
  }
  return req.socket?.remoteAddress || 'unknown';
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(body);
}

async function readJsonBody(req, maxBytes = 4096) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new TtsHttpError(413, 'PAYLOAD_TOO_LARGE', '请求内容过大。');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new TtsHttpError(400, 'INVALID_JSON', '请求格式不正确。');
  }
}

export function createAppServer({ config, catalog, limiter, ttsService }) {
  return createServer(async (req, res) => {
    const origin = req.headers.origin;
    const corsHeaders = {};
    if (origin && config.allowedOrigins.includes(origin)) {
      corsHeaders['Access-Control-Allow-Origin'] = origin;
      corsHeaders['Vary'] = 'Origin';
      corsHeaders['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
      corsHeaders['Access-Control-Allow-Headers'] = 'Content-Type';
    }

    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', 'http://localhost');
    const ip = getClientIp(req, config.trustProxy);

    try {
      if (req.method === 'GET' && url.pathname === '/api/health') {
        sendJson(
          res,
          200,
          {
            ok: true,
            configured: Boolean(config.apiKey),
            model: config.model,
            personalizedLines: catalog.personalizedIds.length,
            stats: limiter.getStats(),
          },
          corsHeaders,
        );
        return;
      }

      if (url.pathname.startsWith('/api/voice/') && !limiter.checkRequestRate(ip)) {
        sendJson(
          res,
          429,
          { ok: false, code: 'RATE_LIMITED', message: '请求太快啦，稍微等一下再试吧。' },
          corsHeaders,
        );
        return;
      }

      if (req.method === 'POST' && url.pathname === '/api/voice/prepare') {
        const body = await readJsonBody(req);
        const rawName = typeof body?.name === 'string' ? body.name : '';

        if (rawName.trim() === DEFAULT_CHILD_NAME) {
          sendJson(
            res,
            200,
            {
              ok: true,
              name: DEFAULT_CHILD_NAME,
              personalized: false,
              readyIds: [],
              personalizedLineIds: catalog.personalizedIds,
            },
            corsHeaders,
          );
          return;
        }

        const validation = validateChildName(rawName, config.blockedExtra);
        if (!validation.ok) {
          sendJson(
            res,
            400,
            { ok: false, code: validation.code, message: validation.message },
            corsHeaders,
          );
          return;
        }

        const result = await ttsService.prepareName({
          name: validation.name,
          cacheName: validation.cacheName,
          ip,
          preloadIds: ['chapter-0'],
        });
        sendJson(res, 200, result, corsHeaders);
        return;
      }

      if (req.method === 'GET' && url.pathname === '/api/voice/clip') {
        const rawName = url.searchParams.get('name') || '';
        const id = url.searchParams.get('id') || '';

        if (rawName.trim() === DEFAULT_CHILD_NAME) {
          sendJson(
            res,
            404,
            { ok: false, code: 'USE_STATIC', message: '默认名字请直接使用静态音频。' },
            corsHeaders,
          );
          return;
        }

        const validation = validateChildName(rawName, config.blockedExtra);
        if (!validation.ok) {
          sendJson(
            res,
            400,
            { ok: false, code: validation.code, message: validation.message },
            corsHeaders,
          );
          return;
        }

        const { filePath, cached } = await ttsService.getOrSynthesize({
          name: validation.name,
          cacheName: validation.cacheName,
          lineId: id,
          ip,
        });

        const info = await stat(filePath);
        res.writeHead(200, {
          'Content-Type': 'audio/mpeg',
          'Content-Length': String(info.size),
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
          'X-TTS-Cache': cached ? 'HIT' : 'MISS',
          ...corsHeaders,
        });
        createReadStream(filePath).pipe(res);
        return;
      }

      sendJson(res, 404, { ok: false, code: 'NOT_FOUND', message: 'Not found' }, corsHeaders);
    } catch (error) {
      if (error instanceof TtsHttpError) {
        sendJson(
          res,
          error.status,
          { ok: false, code: error.code, message: error.message },
          corsHeaders,
        );
        return;
      }
      console.error('[tts-server] unexpected error:', error);
      sendJson(
        res,
        500,
        { ok: false, code: 'INTERNAL_ERROR', message: '服务器开小差了，请稍后再试。' },
        corsHeaders,
      );
    }
  });
}

const isEntrypoint = process.argv[1] === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  const rootDir = fileURLToPath(new URL('../', import.meta.url));
  await loadEnvFiles(rootDir);
  const config = loadConfig(process.env, rootDir);
  const catalog = await loadVoiceCatalog(rootDir);
  const limiter = createLimiter({
    maxRequestsPerMinute: config.maxRequestsPerMinute,
    maxNewNamesPerIpPerDay: config.maxNewNamesPerIpPerDay,
    maxDailySyntheses: config.maxDailySyntheses,
  });
  const ttsService = createTtsService({ config, catalog, limiter });
  const server = createAppServer({ config, catalog, limiter, ttsService });

  server.listen(config.port, config.host, () => {
    console.log(
      `[tts-server] listening on http://${config.host}:${config.port} (model=${config.model}, configured=${Boolean(config.apiKey)}, personalizedLines=${catalog.personalizedIds.length})`,
    );
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
