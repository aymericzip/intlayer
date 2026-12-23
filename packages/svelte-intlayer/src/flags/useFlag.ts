import {
  getDecidedHydrationFlags,
  getVisitorFlags,
} from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import type { Readable } from 'svelte/store';
import { createFlagSnapshotStore } from './flagSnapshot';

/**
 * Value of a feature flag declared in `intlayer.config.ts`, as a store
 * updated when this flag changes: Live Content (`intlayer live`) or an Intlayer Studio edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```svelte
 * <script>
 *   const layout = useFlag('pricing-layout'); // $layout: 'grid' | 'list'
 * </script>
 * ```
 */
export const useFlag = <Key extends FlagKey>(
  key: Key
): Readable<FlagValueOf<Key>> =>
  createFlagSnapshotStore(
    (locale) => getVisitorFlags({ locale })[key] as FlagValueOf<Key>,
    () => getDecidedHydrationFlags()[key] as FlagValueOf<Key>
  );

/**
 * Values of every feature flag, by key, as a store updated when any flag
 * changes.
 *
 * @example
 * ```svelte
 * <script>
 *   const flags = useFlags(); // $flags
 * </script>
 * ```
 */
export const useFlags = (): Readable<FlagRegistryValues> =>
  createFlagSnapshotStore(
    (locale) => getVisitorFlags({ locale }) as FlagRegistryValues,
    getDecidedHydrationFlags
  );
