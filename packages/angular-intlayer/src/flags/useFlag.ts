import { DestroyRef, inject, type Signal, signal } from '@angular/core';
import { getFlagStore, getHydrationFlags } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';

/**
 * Signal of `getSnapshot()`, updated when the flag store changes until the
 * injection context is destroyed. Call it in an injection context
 * (constructor, field initializer).
 *
 * @param getSnapshot - Reads the value from the store.
 */
const useFlagSnapshot = <Snapshot>(
  getSnapshot: () => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Signal<Snapshot> => {
  // First the values the server rendered: hydration matches them
  const snapshot = signal(getHydrationSnapshot());
  const updateSnapshot = () => snapshot.set(getSnapshot());

  const unsubscribe = getFlagStore().subscribe(updateSnapshot);
  // The change detection that hydrates runs synchronously: after it
  queueMicrotask(updateSnapshot);

  inject(DestroyRef, { optional: true })?.onDestroy(unsubscribe);

  return snapshot.asReadonly();
};

/**
 * Value of a feature flag declared in `intlayer.config.ts`, as a signal
 * updated when this flag changes: live sync (`intlayer live`) or CMS edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```ts
 * export class Pricing {
 *   layout = useFlag('pricing-layout'); // layout(): 'grid' | 'list'
 * }
 * ```
 */
export const useFlag = <Key extends FlagKey>(
  key: Key
): Signal<FlagValueOf<Key>> =>
  useFlagSnapshot(
    () => getFlagStore().getValue(key) as FlagValueOf<Key>,
    () => getHydrationFlags()[key] as FlagValueOf<Key>
  );

/**
 * Values of every feature flag, by key, as a signal updated when any flag
 * changes.
 *
 * @example
 * ```ts
 * export class Header {
 *   flags = useFlags(); // flags()
 * }
 * ```
 */
export const useFlags = (): Signal<FlagRegistryValues> =>
  useFlagSnapshot(
    () => getFlagStore().getValues() as FlagRegistryValues,
    getHydrationFlags
  );
