import {
  type Accessor,
  createEffect,
  createSignal,
  on,
  onCleanup,
} from 'solid-js';
import { getStudioStatus } from './studioStatus';

type DatabaseReadState<Result> =
  | { status: 'loading' | 'offline' }
  | { status: 'success'; data: Result }
  | { status: 'error'; error: unknown };

/**
 * Asks the server whether the backend runs. A host without the SolidStart
 * server (static files only) has no server functions: try the read anyway.
 */
const isStudioAvailable = (): Promise<boolean> =>
  getStudioStatus().then(
    ({ isAvailable }) => isAvailable,
    () => true
  );

/**
 * Runs a database read in the browser, once hydrated, and again when
 * `parameters` change. The pre-rendered page shows the loading state, and a
 * response that arrives after a change is dropped.
 */
export const useDatabaseRead = <Parameters extends unknown[], Result>(
  parameters: () => Parameters,
  read: (...values: Parameters) => Promise<Result>
): Accessor<DatabaseReadState<Result>> => {
  const [state, setState] = createSignal<DatabaseReadState<Result>>({
    status: 'loading',
  });
  // Effects run in the browser only, after the hydration
  createEffect(
    on(parameters, (values) => {
      let isCurrent = true;

      const load = async () => {
        setState({ status: 'loading' });
        try {
          if (!(await isStudioAvailable())) {
            if (isCurrent) setState({ status: 'offline' });
            return;
          }
          if (!isCurrent) return;

          const data = await read(...values);

          if (isCurrent) setState({ status: 'success', data });
        } catch (error) {
          if (isCurrent) setState({ status: 'error', error });
        }
      };

      void load();
      onCleanup(() => {
        isCurrent = false;
      });
    })
  );

  return state;
};
