import { afterEach, describe, expect, it, vi } from 'vitest';
import { request } from '../src/client/api.ts';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function waitForAbort(signal: AbortSignal) {
  return new Promise<never>((_, reject) => {
    if (signal.aborted) reject(signal.reason);
    else
      signal.addEventListener('abort', () => reject(signal.reason), {
        once: true,
      });
  });
}

describe('webview requests', () => {
  it('turns a stalled save into a recoverable timeout', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', (_url: string, { signal }: RequestInit) =>
      waitForAbort(signal!),
    );
    const result = expect(
      request('progress', { body: {} }),
    ).rejects.toMatchObject({ code: 'timeout' });
    await vi.advanceTimersByTimeAsync(12_000);
    await result;
  });

  it('preserves user cancellation without relabeling it as a timeout', async () => {
    const controller = new AbortController();
    vi.stubGlobal('fetch', (_url: string, { signal }: RequestInit) =>
      waitForAbort(signal!),
    );
    const result = expect(
      request('init', { signal: controller.signal }),
    ).rejects.toHaveProperty('name', 'AbortError');
    controller.abort();
    await result;
  });

  it('keeps server conflict codes available to the UI', async () => {
    vi.stubGlobal('fetch', async () =>
      Response.json(
        { code: 'revision_changed', message: 'Reload' },
        { status: 409 },
      ),
    );
    await expect(request('submit')).rejects.toMatchObject({
      code: 'revision_changed',
      message: 'Reload',
    });
  });
});
