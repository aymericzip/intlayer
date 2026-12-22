import { type Ref, readonly, ref, watch } from 'vue';

/** Counts the times `readValue()` changes after the first render. */
export const useChangeCount = (
  readValue: () => string
): {
  changeCount: Readonly<Ref<number>>;
  lastChangeDate: Readonly<Ref<Date | undefined>>;
} => {
  const changeCount = ref(0);
  const lastChangeDate = ref<Date>();

  watch(readValue, () => {
    changeCount.value += 1;
    lastChangeDate.value = new Date();
  });

  return {
    changeCount: readonly(changeCount),
    lastChangeDate: readonly(lastChangeDate),
  };
};
