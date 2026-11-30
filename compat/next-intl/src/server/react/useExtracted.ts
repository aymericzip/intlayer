import { createExtractedTranslator } from '@intlayer/use-intl';
import type { useExtracted as UpstreamUseExtracted } from 'next-intl';
import { resolveServerLocale } from './resolveLocale';

/**
 * Server counterpart of `useExtracted`: formats each source message with its
 * values for the request locale, like the uncompiled upstream hook.
 */
export const useExtracted = ((_namespace?: string) =>
  createExtractedTranslator(
    resolveServerLocale()
  )) as unknown as typeof UpstreamUseExtracted;
