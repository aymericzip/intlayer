'use client';

import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { useContext, useMemo } from 'react';
import { IntlayerClientContext } from 'react-intlayer';
import type { _useExtracted as UpstreamUseExtracted } from 'use-intl/react';
import { createExtractedTranslator } from '../shared/extractedTranslator';

/**
 * Drop-in for use-intl's `useExtracted` (exported as `_useExtracted`): `t()`
 * takes the source message itself and formats it with its values for the
 * current locale, like the uncompiled upstream hook. The namespace only
 * scopes compiled lookups upstream, so it has no effect here.
 *
 * @example
 * ```tsx
 * const t = useExtracted();
 * t('Hello {name}!', { name: 'Ann' });
 * ```
 */
export const _useExtracted = ((_namespace?: string) => {
  const { locale } = useContext(IntlayerClientContext) ?? {};

  return useMemo(
    () => createExtractedTranslator(locale as LocalesValues),
    [locale]
  );
}) as unknown as typeof UpstreamUseExtracted;
