import { RuntimeLoader } from '@rive-app/react-webgl2';
import wasm from '@rive-app/webgl2/rive.wasm?url';
import fallbackWasm from '@rive-app/webgl2/rive_fallback.wasm?url';

let runtimePromise: Promise<void> | null = null;
const bufferCache = new Map<string, Promise<ArrayBuffer>>();

export function initRiveRuntime(): Promise<void> {
  if (!runtimePromise) {
    RuntimeLoader.setWasmUrl(wasm);
    RuntimeLoader.setWasmFallbackUrl(fallbackWasm);
    runtimePromise = RuntimeLoader.awaitInstance()
      .then(() => undefined)
      .catch((error: unknown) => {
        runtimePromise = null;
        throw error;
      });
  }
  return runtimePromise;
}

export async function loadRiveBuffer(
  url: string,
  fetcher: typeof fetch = fetch,
): Promise<ArrayBuffer> {
  let pending = bufferCache.get(url);
  if (!pending) {
    pending = fetcher(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load Rive asset ${url} (${response.status})`);
        }
        return response.arrayBuffer();
      })
      .catch((error: unknown) => {
        bufferCache.delete(url);
        throw error;
      });
    bufferCache.set(url, pending);
  }
  const buffer = await pending;
  return buffer.slice(0);
}

export async function preloadRiveAssets(urls: readonly string[]): Promise<void> {
  await Promise.allSettled([initRiveRuntime(), ...urls.map((url) => loadRiveBuffer(url))]);
}

export function clearRiveCache(): void {
  bufferCache.clear();
}

const SPLASH_CHECK_INTERVAL_MS = 80;
const SPLASH_MAX_WAIT_MS = 3200;

/**
 * Sample corners and center of a Rive canvas to detect whether the free-tier
 * black Rive splash screen is still playing.
 *
 * Returns `true` when the frame looks like the real scene/character (either
 * transparent corners for puppets, or non-black sky/meadow for the full stage).
 */
export function isCanvasPastSplash(canvas: HTMLCanvasElement, expectOpaqueStage = false): boolean {
  if (!canvas.width || !canvas.height) return false;
  try {
    const probe = document.createElement('canvas');
    probe.width = 16;
    probe.height = 16;
    const ctx = probe.getContext('2d', { willReadFrequently: true });
    if (!ctx) return true;
    ctx.drawImage(canvas, 0, 0, 16, 16);
    const { data } = ctx.getImageData(0, 0, 16, 16);
    const pixel = (x: number, y: number) => {
      const i = (y * 16 + x) * 4;
      return [data[i]!, data[i + 1]!, data[i + 2]!, data[i + 3]!] as const;
    };
    const corners = [pixel(1, 1), pixel(14, 1), pixel(1, 14), pixel(14, 14)];
    const isNearBlackOpaque = ([r, g, b, a]: readonly [number, number, number, number]) =>
      a > 220 && r < 18 && g < 18 && b < 18;
    // Free-tier Rive splash renders an opaque pure-black backdrop across all 4 corners.
    if (corners.every(isNearBlackOpaque)) return false;

    if (expectOpaqueStage) {
      // Stage should have non-transparent painted pixels (sky/meadow).
      return corners.some(([, , , a]) => a > 200);
    }
    // Puppet should have transparent corners and visible opaque center pixels.
    const center = pixel(8, 8);
    const lowerCenter = pixel(8, 10);
    return center[3] > 20 || lowerCenter[3] > 20;
  } catch {
    return true;
  }
}

export function waitForFirstRiveFrame(
  rive: { drawFrame: () => void },
  raf: typeof requestAnimationFrame = requestAnimationFrame,
  options?: { canvas?: HTMLCanvasElement | null; expectOpaqueStage?: boolean; maxWaitMs?: number },
): Promise<void> {
  rive.drawFrame();
  return new Promise((resolve) => {
    raf(() => {
      raf(() => {
        const canvas = options?.canvas;
        if (!canvas || typeof document === 'undefined') {
          resolve();
          return;
        }
        const expectOpaque = Boolean(options?.expectOpaqueStage);
        const deadline = performance.now() + (options?.maxWaitMs ?? SPLASH_MAX_WAIT_MS);
        const poll = () => {
          if (isCanvasPastSplash(canvas, expectOpaque) || performance.now() >= deadline) {
            resolve();
            return;
          }
          window.setTimeout(() => {
            raf(poll);
          }, SPLASH_CHECK_INTERVAL_MS);
        };
        poll();
      });
    });
  });
}
