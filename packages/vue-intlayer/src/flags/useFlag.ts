import {
  getDecidedHydrationFlags,
  getVisitorFlags,
} from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import type { Ref } from 'vue';
import { useFlagSnapshot } from './flagSnapshot';

/**
 * Value of a feature flag declared in `intlayer.config.ts`, as a ref updated
 * when this flag changes: Live Content (`intlayer live`) or an Intlayer Studio edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * const layout = useFlag('pricing-layout'); // Ref<'grid' | 'list'>
 * </script>
 * ```
 */
export const useFlag = <Key extends FlagKey>(
  key: Key
): Readonly<Ref<FlagValueOf<Key>>> =>
  useFlagSnapshot(
    (locale) => getVisitorFlags({ locale })[key] as FlagValueOf<Key>,
    () => getDecidedHydrationFlags()[key] as FlagValueOf<Key>
  );

/**
 * Values of every feature flag, by key, as a ref updated when any flag
 * changes.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * const flags = useFlags();
 * </script>
 * ```
 */
export const useFlags = (): Readonly<Ref<FlagRegistryValues>> =>
  useFlagSnapshot(
    (locale) => getVisitorFlags({ locale }) as FlagRegistryValues,
    getDecidedHydrationFlags
  );
