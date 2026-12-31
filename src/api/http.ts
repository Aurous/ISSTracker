const TIMEOUT_MS = 10_000;

/** GET JSON, failing on HTTP errors and on requests that hang. */
export async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  });
  if (!response.ok) {
    throw new Error(`${new URL(url).host} responded with ${response.status}`);
  }
  return response.json() as Promise<T>;
}
