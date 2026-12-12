'use client';

import {
  getLocaleGetter,
  type LocaleGetter,
} from '@intlayer/core/localization';
import { useContext } from 'react';
import { IntlayerClientContext } from './IntlayerProvider';

/**
 * Getter of the current locale, for `localize` and the navigation runtime:
 * one per locale, so what is localized for it keeps its identity across
 * renders.
 */
export const useLocaleGetter = (): LocaleGetter =>
  getLocaleGetter(useContext(IntlayerClientContext).locale);
