import { useCallback, useEffect, useState } from 'react';
import { getDashboardOverview, isRouteMissing, type DashboardOverview } from '../services/sprint5';

export type OverviewState =
  | { status: 'loading' }
  | { status: 'ready'; data: DashboardOverview }
  | { status: 'unavailable' } // route not deployed → screens fall back to locally derived totals
  | { status: 'error'; message: string };

/**
 * Loads the four organisation totals. On a real failure the dashboard shows an error with
 * "retry" and no numbers (a stale count is worse than none); on 404/405 it silently falls
 * back to the totals derived from the already-loaded lists.
 */
export const useDashboardOverview = (enabled: boolean = true) => {
  const [state, setState] = useState<OverviewState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    setState({ status: 'loading' });
    getDashboardOverview(controller.signal)
      .then((data) => setState({ status: 'ready', data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState(isRouteMissing(error)
          ? { status: 'unavailable' }
          : { status: 'error', message: error instanceof Error ? error.message : String(error) });
      });
    return () => controller.abort();
  }, [enabled, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { state, reload };
};
