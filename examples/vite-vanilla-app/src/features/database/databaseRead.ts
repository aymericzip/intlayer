import { isBrowser } from '../../components/ui/dom';

/** State of a read: pending, resolved or failed. */
export type DatabaseReadState<Result> =
  | { status: 'loading' }
  | { status: 'success'; data: Result }
  | { status: 'error'; error: unknown };

/** Settled and pending reads of the visit, by key. */
const readStates = new Map<string, DatabaseReadState<unknown>>();

/**
 * State of a database read, started on its first call. Reads run in the
 * browser only: the build renders `loading`. `onSettled` renders the result.
 *
 * @param readKey - Identifies the read: every input of `read` must be in it.
 * @param read - The read, such as `() => db.blogPost.get(postId, { locale })`.
 */
export const readDatabase = <Result>(
  readKey: string,
  read: () => Promise<Result>,
  onSettled: () => void
): DatabaseReadState<Result> => {
  const readState = readStates.get(readKey) as
    | DatabaseReadState<Result>
    | undefined;

  if (readState) return readState;
  if (!isBrowser) return { status: 'loading' };

  readStates.set(readKey, { status: 'loading' });
  read().then(
    (data) => {
      readStates.set(readKey, { status: 'success', data });
      onSettled();
    },
    (error: unknown) => {
      readStates.set(readKey, { status: 'error', error });
      onSettled();
    }
  );

  return { status: 'loading' };
};
