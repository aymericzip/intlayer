/**
 * Feature flags declared in `intlayer.config.ts` (`flags`), readable anywhere:
 * server, loader, middleware or client. Framework bindings expose `useFlag`
 * (`react-intlayer/flags`, …) on top of the same store.
 *
 * @example
 * ```ts
 * import { getFlag } from 'intlayer/flags';
 *
 * const layout = getFlag('pricing-layout'); // 'grid' | 'list'
 * ```
 */
export { getFlag, getFlags, subscribeFlags } from '@intlayer/core/flags';
export type {
  BooleanFlagDeclaration,
  FlagDeclaration,
  FlagsConfig,
  FlagValue,
  StringFlagDeclaration,
} from '@intlayer/types/flag';
export type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
