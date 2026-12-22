import { createEffect, createSignal } from 'solid-js';
import { getStudioStatus } from './studioStatus';

type DatabaseReadState<Result> =
  | { status: 'loading' | 'offline' }
  | { status: 'success'; data: Result }
  | { status: 'error'; error: unknown };

/** A static host has no server function: read the database directly. */
const isStudioAvailable = (): Promise<boolean> =>
  getStudioStatus().then(
    ({ available }) => available,
    () => true
  );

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
        if (!(await isStudioAvailable())) {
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
