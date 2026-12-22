import { useEffect, useState } from 'preact/hooks';

/** State of a read: pending, resolved or failed. */
export type DatabaseReadState<Result> =
  | { status: 'loading' }
  | { status: 'success'; data: Result }
  | { status: 'error'; error: unknown };

/**
 * Runs a database read and re-runs it when `readKey` changes. A response that
 * arrives after the key changed is dropped.
 *
 * @param readKey - Identifies the read: every input of `read` must be in it.
 * @param read - The read, such as `() => db.blogPost.get(postId, { locale })`.
 */
export const useDatabaseRead = <Result>(
  readKey: string,
  read: () => Promise<Result>
): DatabaseReadState<Result> => {
  const [settledRead, setSettledRead] = useState<{
    readKey: string;
    state: DatabaseReadState<Result>;
  } | null>(null);

  useEffect(() => {
    let isCurrent = true;

    read().then(
      (data) => {
        if (isCurrent) {
          setSettledRead({ readKey, state: { status: 'success', data } });
        }
      },
      (error: unknown) => {
        if (isCurrent) {
          setSettledRead({ readKey, state: { status: 'error', error } });
        }
      }
    );

    return () => {
      isCurrent = false;
    };
  }, [readKey]);

  return settledRead?.readKey === readKey
    ? settledRead.state
    : { status: 'loading' };
};
