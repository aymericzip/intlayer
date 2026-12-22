import { createEffect, createSignal } from 'solid-js';

type DatabaseReadState<Result> =
  | { status: 'loading' | 'offline' }
  | { status: 'success'; data: Result }
  | { status: 'error'; error: unknown };

/** Vite checks the local backend. Static hosts can use the database directly. */
const isStudioAvailable = async (signal: AbortSignal) => {
  const response = await fetch('/__showcase/studio', { signal });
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
  const [state, setState] = createSignal<DatabaseReadState<Result>>({
    status: 'loading',
  });
  createEffect(parameters, (values) => {
    const controller = new AbortController();
    const { signal } = controller;
    const load = async () => {
      setState({ status: 'loading' });
      try {
        if (!(await isStudioAvailable(signal))) {
          if (!signal.aborted) setState({ status: 'offline' });
          return;
        }
        if (signal.aborted) return;
        const data = await read(...values);
        if (!signal.aborted) setState({ status: 'success', data });
      } catch (error) {
        if (!signal.aborted) setState({ status: 'error', error });
      }
    };
    void load();
    return () => controller.abort();
  });
  return state;
};
