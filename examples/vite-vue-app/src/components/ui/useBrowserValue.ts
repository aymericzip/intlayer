import { onMounted, onUnmounted, type Ref, readonly, ref } from 'vue';

type Unsubscribe = () => void;

/**
 * Reads a value that only exists in the browser (`localStorage`, the theme of
 * `<html>`, the frame of the page). The pre-rendered HTML and the hydration
 * render use `serverValue`, so hydration matches; the value switches to
 * `readValue()` once mounted, then follows `subscribe`.
 */
export const useBrowserValue = <Value>(
  readValue: () => Value,
  serverValue: Value,
  subscribe?: (onChange: () => void) => Unsubscribe
): Readonly<Ref<Value>> => {
  const value = ref(serverValue) as Ref<Value>;
  let unsubscribe: Unsubscribe | undefined;

  onMounted(() => {
    const update = () => {
      value.value = readValue();
    };

    update();
    unsubscribe = subscribe?.(update);
  });

  onUnmounted(() => unsubscribe?.());

  return readonly(value) as Readonly<Ref<Value>>;
};
