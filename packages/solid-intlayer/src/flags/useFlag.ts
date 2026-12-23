import {
  getDecidedHydrationFlags,
  getVisitorFlags,
} from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import type { Accessor } from 'solid-js';
import { useFlagSnapshot } from './flagSnapshot';

/**
 * Value of a feature flag declared in `intlayer.config.ts`, as an accessor
 * updated when this flag changes: Live Content (`intlayer live`) or an Intlayer Studio edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```tsx
 * const layout = useFlag('pricing-layout'); // layout(): 'grid' | 'list'
 * ```
 */
export const useFlag = <Key extends FlagKey>(
  key: Key
): Accessor<FlagValueOf<Key>> =>
  useFlagSnapshot(
    (locale) => getVisitorFlags({ locale })[key] as FlagValueOf<Key>,
    () => getDecidedHydrationFlags()[key] as FlagValueOf<Key>
  );

/**
 * Values of every feature flag, by key, as an accessor updated when any flag
 * changes.
 *
 * @example
 * ```tsx
 * const flags = useFlags(); // flags()
 * ```
 */
export const useFlags = (): Accessor<FlagRegistryValues> =>
  useFlagSnapshot(
    (locale) => getVisitorFlags({ locale }) as FlagRegistryValues,
    getDecidedHydrationFlags
  );
