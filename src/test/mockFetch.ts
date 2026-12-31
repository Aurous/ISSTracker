import { vi } from 'vitest';

type Reply = { status?: number; body?: unknown };

/** Stub fetch with a handler that maps a URL to a JSON reply. */
export function mockFetch(handler: (url: string) => Reply) {
  const mock = vi.fn(async (url: string) => {
    const { status = 200, body = {} } = handler(url);
    return new Response(JSON.stringify(body), { status });
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}
