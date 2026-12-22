import { onMounted, onUnmounted, type Ref, readonly, ref } from 'vue';

/** Route served by `intlayer live` next to the app. */
const LIVE_STATE_URL = '/_intlayer/state';

/**
 * Whether the page is served by the `intlayer live` proxy. Asked once
 * mounted: the pre-rendered HTML always says it is not.
 */
export const useIsBehindLiveProxy = (): Readonly<Ref<boolean>> => {
  const isBehindLiveProxy = ref(false);
  const abortController = new AbortController();

  onMounted(async () => {
    try {
      const response = await fetch(LIVE_STATE_URL, {
        signal: abortController.signal,
      });

      isBehindLiveProxy.value =
        response.ok &&
        Boolean(response.headers.get('content-type')?.includes('json'));
      // Only the headers matter: an unread body keeps the connection open
      void response.body?.cancel();
    } catch {
      isBehindLiveProxy.value = false;
    }
  });

  onUnmounted(() => abortController.abort());

  return readonly(isBehindLiveProxy);
};
