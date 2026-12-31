import { useCallback, useEffect, useState } from 'react';

interface FetchState<T> {
  data?: T;
  /** Set when the latest attempt failed; `data` keeps the last good value. */
  error?: Error;
}

/**
 * Load data on mount and, when `intervalMs` is given, keep it fresh.
 * `fetcher` must be a stable reference.
 */
export function useFetch<T>(fetcher: (signal: AbortSignal) => Promise<T>, intervalMs?: number) {
  const [state, setState] = useState<FetchState<T>>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      try {
        const data = await fetcher(controller.signal);
        if (controller.signal.aborted) return;
        setState({ data });
      } catch (cause) {
        if (controller.signal.aborted) return;
        const error = cause instanceof Error ? cause : new Error(String(cause));
        setState((previous) => ({ ...previous, error }));
      }
      // Scheduling after each response means slow requests never overlap.
      if (intervalMs) timer = setTimeout(refresh, intervalMs);
    }

    // Don't spend the API's rate limit on a tab nobody is looking at:
    // pause while hidden and catch up as soon as it is visible again.
    function refresh() {
      if (document.hidden) {
        document.addEventListener('visibilitychange', refresh, {
          once: true,
          signal: controller.signal,
        });
      } else {
        void load();
      }
    }

    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [fetcher, intervalMs, attempt]);

  const retry = useCallback(() => {
    setState(({ data }) => ({ data }));
    setAttempt((count) => count + 1);
  }, []);

  return { ...state, loading: !state.data && !state.error, retry };
}
