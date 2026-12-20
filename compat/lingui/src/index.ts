'use client';

/**
 * @intlayer/lingui — Drop-in replacement for `@lingui/core` and `@lingui/react`.
 *
 * Alias BOTH `@lingui/core` and `@lingui/react` to this package in your
 * bundler configuration (e.g. via the `linguiVitePlugin`).
 *
 * Messages are served from intlayer's `messages` dictionary rather than
 * lingui's compiled catalogs. ICU MessageFormat syntax is fully supported.
 *
 * @see https://intlayer.org/doc/compatibility/lingui
 */

export * from './core';

// ── @lingui/react re-exports ───────────────────────────────────────────────

export type {
  I18nContext,
  I18nProviderProps,
  TransProps,
  TransRenderCallbackOrComponent,
  TransRenderProps,
} from '@lingui/react';
export { I18nProvider } from './I18nProvider';
export { LinguiContext } from './LinguiContext';
export { Trans, TransDictionary, TransDictionaryDynamic } from './Trans';
export { useDictionary } from './useDictionary';
export {
  type DynamicDictionaryEntry,
  useDictionaryDynamic,
} from './useDictionaryDynamic';
export { useLingui } from './useLingui';
