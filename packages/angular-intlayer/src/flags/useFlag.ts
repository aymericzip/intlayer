import type { Signal } from '@angular/core';
import {
  getDecidedHydrationFlags,
  getVisitorFlags,
} from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { useFlagSnapshot } from './flagSnapshot';

/**
 * Value of a feature flag declared in `intlayer.config.ts`, as a signal
 * updated when this flag changes: Live Content (`intlayer live`) or an Intlayer Studio edit.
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
    (locale) => getVisitorFlags({ locale })[key] as FlagValueOf<Key>,
    () => getDecidedHydrationFlags()[key] as FlagValueOf<Key>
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
    (locale) => getVisitorFlags({ locale }) as FlagRegistryValues,
    getDecidedHydrationFlags
  );
