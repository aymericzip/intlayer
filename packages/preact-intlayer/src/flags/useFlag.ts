import {
  getDecidedHydrationFlags,
  getVisitorFlags,
} from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { useCallback, useContext } from 'preact/hooks';
import { IntlayerClientContext } from '../client/IntlayerProvider';
import { useFlagSnapshot } from './flagSnapshot';

/**
 * Values served to the visitor of the page, the provider locale included.
 */
const useVisitorFlagValues = (): (() => FlagRegistryValues) => {
  const { locale } = useContext(IntlayerClientContext) ?? {};

  return useCallback(
    () => getVisitorFlags({ locale: locale as string | undefined }),
    [locale]
  );
};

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
  const getVisitorFlagValues = useVisitorFlagValues();
  const getFlagValue = useCallback(
    () => getVisitorFlagValues()[key],
    [getVisitorFlagValues, key]
  );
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
    useVisitorFlagValues(),
    getDecidedHydrationFlags
  ) as FlagRegistryValues;
