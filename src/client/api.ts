export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function request<T>(
  path: string,
  options: { body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const { body, signal } = options;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  else signal?.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(cancel, 12_000);
  try {
    const response = await fetch(`/api/${path}`, {
      signal: controller.signal,
      method: body === undefined ? 'GET' : 'POST',
      headers:
        body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const payload = await response.json().catch(() => {
      if (controller.signal.aborted) throw controller.signal.reason;
      return undefined;
    });
    if (!response.ok || !payload) {
      throw new ApiError(
        payload?.code ?? 'unavailable',
        payload?.message ?? 'The garden could not be reached. Try again.',
      );
    }
    return payload as T;
  } catch (error) {
    if (controller.signal.aborted && !signal?.aborted) {
      throw new ApiError(
        'timeout',
        'The garden took too long to respond. Try again.',
      );
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', cancel);
  }
}
