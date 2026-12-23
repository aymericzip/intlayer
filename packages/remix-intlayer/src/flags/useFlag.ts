import { getFlag, getFlags } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';

/**
 * Value of a feature flag declared in `intlayer.config.ts`, for the visitor
 * of the request being handled: its `INTLAYER_VISITOR` cookie, locale,
 * path, device, and the values forced with `?intlayer_force=`. Same signature
 * as `useFlag` of `react-intlayer/flags`.
 *
 * Remix renders on the server: a new value (Live Content, Intlayer Studio)
 * applies to the next request. Pass the value to a client entry as a prop.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```tsx
 * const PricingTable = () => () =>
 *   useFlag('pricing-layout') === 'grid' ? <Grid /> : <List />;
 * ```
 */
export const useFlag = <Key extends FlagKey>(key: Key): FlagValueOf<Key> =>
  getFlag(key);

/**
 * Values of every feature flag, by key, for the visitor of the request being
 * handled. See {@link useFlag}.
 */
export const useFlags = (): FlagRegistryValues => getFlags();
