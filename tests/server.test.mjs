import { describe, it, expect } from 'vite-plus/test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateChildName } from '../server/validate.mjs';
import { loadVoiceCatalog } from '../server/voiceCatalog.mjs';
import { createLimiter } from '../server/limiter.mjs';
import { createTtsService } from '../server/ttsService.mjs';
import { createAppServer } from '../server/index.mjs';
import { loadConfig } from '../server/config.mjs';

const rootDir = fileURLToPath(new URL('../', import.meta.url));

function makeValidMp3Hex() {
  const bytes = Buffer.alloc(1024, 0xaa);
  bytes.write('ID3', 0, 'ascii');
  return bytes.toString('hex');
}

describe('server child name validation', () => {
  it('accepts 1-4 CJK characters and 2-12 ASCII letters', () => {
    expect(validateChildName(' 豆豆 ')).toEqual({ ok: true, name: '豆豆', cacheName: '豆豆' });
    expect(validateChildName('一')).toEqual({ ok: true, name: '一', cacheName: '一' });
    expect(validateChildName('Ethan')).toEqual({ ok: true, name: 'Ethan', cacheName: 'ethan' });
  });

  it('rejects empty, digits, punctuation, overly long text, and blocked words', () => {
    expect(validateChildName('')).toMatchObject({ ok: false, code: 'EMPTY_NAME' });
    expect(validateChildName('豆豆123')).toMatchObject({ ok: false, code: 'INVALID_FORMAT' });
    expect(validateChildName('小兔子乖乖啊')).toMatchObject({ ok: false, code: 'INVALID_FORMAT' });
    expect(validateChildName('你好，帮我读一段话')).toMatchObject({
      ok: false,
      code: 'INVALID_FORMAT',
    });
    expect(validateChildName('admin')).toMatchObject({ ok: false, code: 'BLOCKED_NAME' });
    expect(validateChildName('笨蛋')).toMatchObject({ ok: false, code: 'BLOCKED_NAME' });
  });
});

describe('voice catalog and TTS service', () => {
  it('selects only lines containing the default child name in spoken text', async () => {
    const catalog = await loadVoiceCatalog(rootDir);
    expect(catalog.totalLines).toBeGreaterThan(100);
    expect(catalog.personalizedIds).toContain('chapter-0');
    expect(catalog.personalizedIds).toContain('invite-rabbit');
    expect(catalog.personalizedIds).not.toContain('pack-apple');
    expect(catalog.renderText(catalog.getPersonalizedLine('chapter-0'), '豆豆')).toContain('豆豆');
  });

  it('synthesizes once, deduplicates single-flight calls, serves disk cache, and enforces quotas', async () => {
    const cacheDir = await mkdtemp(join(tmpdir(), 'kabu-tts-test-'));
    try {
      const catalog = await loadVoiceCatalog(rootDir);
      const limiter = createLimiter({
        maxRequestsPerMinute: 50,
        maxNewNamesPerIpPerDay: 2,
        maxDailySyntheses: 3,
      });
      const config = loadConfig(
        {
          MINIMAX_API_KEY: 'test-key',
          MINIMAX_ONLINE_TTS_MODEL: 'speech-2.8-turbo',
          TTS_CACHE_DIR: cacheDir,
        },
        rootDir,
      );

      let fetchCalls = 0;
      const mockFetch = async () => {
        fetchCalls += 1;
        await new Promise((r) => setTimeout(r, 15));
        return new Response(
          JSON.stringify({
            base_resp: { status_code: 0, status_msg: 'success' },
            data: { audio: makeValidMp3Hex() },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      };

      const ttsService = createTtsService({ config, catalog, limiter, fetchImpl: mockFetch });

      // Concurrent requests for the same (name, lineId) trigger only one upstream MiniMax call.
      const [r1, r2] = await Promise.all([
        ttsService.getOrSynthesize({
          name: '豆豆',
          cacheName: '豆豆',
          lineId: 'chapter-0',
          ip: '1.1.1.1',
        }),
        ttsService.getOrSynthesize({
          name: '豆豆',
          cacheName: '豆豆',
          lineId: 'chapter-0',
          ip: '1.1.1.1',
        }),
      ]);
      expect(fetchCalls).toBe(1);
      expect(r1.filePath).toBe(r2.filePath);

      // Different user requesting the same cached name hits disk without spending budget.
      const r3 = await ttsService.getOrSynthesize({
        name: '豆豆',
        cacheName: '豆豆',
        lineId: 'chapter-0',
        ip: '2.2.2.2',
      });
      expect(fetchCalls).toBe(1);
      expect(r3.cached).toBe(true);

      // Second unique name for IP 1.1.1.1 succeeds.
      await ttsService.getOrSynthesize({
        name: '乐乐',
        cacheName: '乐乐',
        lineId: 'chapter-0',
        ip: '1.1.1.1',
      });
      expect(fetchCalls).toBe(2);

      // Third unique new name for IP 1.1.1.1 hits per-IP daily quota.
      await expect(
        ttsService.getOrSynthesize({
          name: '安安',
          cacheName: '安安',
          lineId: 'chapter-0',
          ip: '1.1.1.1',
        }),
      ).rejects.toMatchObject({ status: 429, code: 'NAME_QUOTA_EXCEEDED' });

      // Different IP succeeds for 3rd daily synthesis, then global daily limit (3) blocks 4th.
      await ttsService.getOrSynthesize({
        name: '安安',
        cacheName: '安安',
        lineId: 'chapter-0',
        ip: '3.3.3.3',
      });
      await expect(
        ttsService.getOrSynthesize({
          name: '果果',
          cacheName: '果果',
          lineId: 'chapter-0',
          ip: '4.4.4.4',
        }),
      ).rejects.toMatchObject({ status: 503, code: 'DAILY_LIMIT_REACHED' });
    } finally {
      await rm(cacheDir, { recursive: true, force: true });
    }
  });

  it('serves prepare and clip HTTP endpoints end-to-end with cache headers', async () => {
    const cacheDir = await mkdtemp(join(tmpdir(), 'kabu-http-test-'));
    const catalog = await loadVoiceCatalog(rootDir);
    const limiter = createLimiter();
    const config = loadConfig(
      {
        MINIMAX_API_KEY: 'test-key',
        TTS_CACHE_DIR: cacheDir,
      },
      rootDir,
    );
    let upstreamCount = 0;
    const ttsService = createTtsService({
      config,
      catalog,
      limiter,
      fetchImpl: async () => {
        upstreamCount += 1;
        return new Response(
          JSON.stringify({
            base_resp: { status_code: 0 },
            data: { audio: makeValidMp3Hex() },
          }),
          { status: 200 },
        );
      },
    });
    const server = createAppServer({ config, catalog, limiter, ttsService });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;

    try {
      const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
      expect(health).toMatchObject({ ok: true, configured: true });

      const badPrep = await fetch(`${baseUrl}/api/voice/prepare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: '12345' }),
      });
      expect(badPrep.status).toBe(400);

      const prep = await fetch(`${baseUrl}/api/voice/prepare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: '糖糖' }),
      }).then((r) => r.json());
      expect(prep).toMatchObject({
        ok: true,
        name: '糖糖',
        personalized: true,
        readyIds: ['chapter-0'],
      });
      expect(upstreamCount).toBe(1);

      const clipRes = await fetch(
        `${baseUrl}/api/voice/clip?name=${encodeURIComponent('糖糖')}&id=chapter-0`,
      );
      expect(clipRes.status).toBe(200);
      expect(clipRes.headers.get('content-type')).toBe('audio/mpeg');
      expect(clipRes.headers.get('x-tts-cache')).toBe('HIT');
      const audioBytes = Buffer.from(await clipRes.arrayBuffer());
      expect(audioBytes.subarray(0, 3).toString('ascii')).toBe('ID3');
      expect(upstreamCount).toBe(1);

      const nonPersonalized = await fetch(
        `${baseUrl}/api/voice/clip?name=${encodeURIComponent('糖糖')}&id=pack-apple`,
      );
      expect(nonPersonalized.status).toBe(404);
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await rm(cacheDir, { recursive: true, force: true });
    }
  });
});
