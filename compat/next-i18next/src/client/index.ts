'use client';

import { useTranslation } from '@intlayer/react-i18next';
import type { useT as UpstreamUseT } from 'next-i18next/client';

export type { I18nProviderProps } from 'next-i18next/client';
export {
  Trans,
  // Build-time replacements of `useT` (see NEXT_I18NEXT_CALLERS)
  useDictionary,
  useDictionaryDynamic,
} from '@intlayer/react-i18next';
export { I18nProvider } from './I18nProvider';
export { useChangeLanguage } from './useChangeLanguage';

/**
 * Translation hook for App Router Client Components; the language comes from
 * `I18nProvider`. Same as `useTranslation`.
 *
 * @example
 * ```tsx
 * const { t } = useT('home');
 * ```
 */
export const useT = useTranslation as unknown as typeof UpstreamUseT;
