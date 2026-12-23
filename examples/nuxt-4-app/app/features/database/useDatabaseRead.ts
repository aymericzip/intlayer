import { type ComputedRef, computed, onMounted, shallowRef, watch } from 'vue';

/** State of a read: pending, resolved or failed. */
export type DatabaseReadState<Result> =
  | { status: 'loading' }
  | { status: 'success'; data: Result }
  | { status: 'error'; error: unknown };

/**
 * Runs a database read in the browser and re-runs it when `readKey` changes. A
 * response that arrives after the key changed is dropped. The pre-rendered
 * HTML shows the loading state.
 *
 * @param readKey - Identifies the read: every input of `read` must be in it.
 * @param read - The read, such as `() => db.blogPost.get(postId, { locale })`.
 */
export const useDatabaseRead = <Result>(
  readKey: () => string,
  read: () => Promise<Result>
): ComputedRef<DatabaseReadState<Result>> => {
  const settledRead = shallowRef<{
    readKey: string;
    state: DatabaseReadState<Result>;
  }>();

  const runRead = async (currentReadKey: string) => {
    let state: DatabaseReadState<Result>;

    try {
      state = { status: 'success', data: await read() };
    } catch (error) {
      state = { status: 'error', error };
    }

    if (readKey() === currentReadKey) {
      settledRead.value = { readKey: currentReadKey, state };
    }
  };

  onMounted(() => {
    watch(readKey, runRead, { immediate: true });
  });

  return computed(() =>
    settledRead.value?.readKey === readKey()
      ? settledRead.value.state
      : { status: 'loading' }
  );
};
