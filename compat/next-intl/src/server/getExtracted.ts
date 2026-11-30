import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { createExtractedTranslator } from '@intlayer/use-intl';
import type { getExtracted as UpstreamGetExtracted } from 'next-intl/server';
import { getLocale } from './getLocale';

/**
 * Drop-in for next-intl's `getExtracted`: the async `useExtracted` for
 * Server Components, `generateMetadata` and route handlers. Each call formats
 * its source message with its values for the request locale, or the
 * `locale` option.
 *
 * @example
 * ```ts
 * const t = await getExtracted();
 * t('Hello {name}!', { name: 'Ann' });
 * ```
 */
export const getExtracted = (async (
  namespaceOrOptions?: string | { locale?: string; namespace?: string }
) => {
  const locale =
    (typeof namespaceOrOptions === 'object'
      ? namespaceOrOptions?.locale
      : undefined) ?? (await getLocale());

  return createExtractedTranslator(locale as LocalesValues);
}) as unknown as typeof UpstreamGetExtracted;
