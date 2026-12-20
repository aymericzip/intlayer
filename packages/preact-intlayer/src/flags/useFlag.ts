import {
  getDecidedHydrationFlags,
  getVisitorFlags,
} from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { useCallback } from 'preact/hooks';
import { useFlagSnapshot } from './flagSnapshot';

const getFlagValues = () => getVisitorFlags();

/**
 * Value of a feature flag declared in `intlayer.config.ts`. Re-renders when
 * this flag changes: Live Content (`intlayer live`) or an Intlayer Studio edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```tsx
 * const layout = useFlag('pricing-layout'); // 'grid' | 'list'
 * ```
 */
export const useFlag = <Key extends FlagKey>(key: Key): FlagValueOf<Key> => {
  const getFlagValue = useCallback(() => getVisitorFlags()[key], [key]);
  const getHydrationFlagValue = useCallback(
    () => getDecidedHydrationFlags()[key],
    [key]
  );

  return useFlagSnapshot(
    getFlagValue,
    getHydrationFlagValue
  ) as FlagValueOf<Key>;
};

/**
 * Values of every feature flag, by key. Re-renders when any flag changes.
 *
 * @example
 * ```tsx
 * const flags = useFlags();
 * ```
 */
export const useFlags = (): FlagRegistryValues =>
  useFlagSnapshot(
    getFlagValues,
    getDecidedHydrationFlags
  ) as FlagRegistryValues;
