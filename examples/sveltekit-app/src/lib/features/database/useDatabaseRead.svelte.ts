type DatabaseReadState<Result> =
  | { status: 'loading' | 'offline' }
  | { status: 'success'; data: Result }
  | { status: 'error'; error: unknown };

/** The server checks the Studio backend (`routes/api/studio-status`). */
const isStudioAvailable = async (signal: AbortSignal) => {
  const response = await fetch('/api/studio-status', { signal });
  if (
    !response.ok ||
    !response.headers.get('content-type')?.includes('application/json')
  ) {
    // Only the headers matter: an unread body keeps the connection open
    void response.body?.cancel();
    return true;
  }
  const status: { available: boolean } = await response.json();
  return status.available;
};

/** Read after hydration. Ignore stale responses after a selection change. */
export const useDatabaseRead = <Parameters extends unknown[], Result>(
  parameters: () => Parameters,
  read: (...values: Parameters) => Promise<Result>
) => {
  let state = $state.raw<DatabaseReadState<Result>>({
    status: 'loading',
  });
  $effect(() => {
    const values = parameters();
    const controller = new AbortController();
    const { signal } = controller;
    const load = async () => {
      state = { status: 'loading' };
      try {
        if (!(await isStudioAvailable(signal))) {
          if (!signal.aborted) state = { status: 'offline' };
          return;
        }
        if (signal.aborted) return;
        const data = await read(...values);
        if (!signal.aborted) state = { status: 'success', data };
      } catch (error) {
        if (!signal.aborted) state = { status: 'error', error };
      }
    };
    void load();
    return () => controller.abort();
  });
  return () => state;
};
