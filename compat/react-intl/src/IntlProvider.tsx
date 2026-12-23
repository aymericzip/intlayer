'use client';

import { log } from '@intlayer/config/built';
import { CYAN } from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { useMemo } from 'react';
import type { IntlProvider as _IntlProvider } from 'react-intl';
import { IntlayerProvider } from 'react-intlayer';
import { IntlContext } from './context';
import { createIntlObject } from './createIntlObject';

/**
 * Drop-in for react-intl's `IntlProvider`.
 *
 * `defaultRichTextElements`, `formats`, `timeZone` and `onError` apply to every
 * message and formatter. `messages` and `onWarn` are accepted for API
 * compatibility only — Intlayer uses its own compiled dictionaries.
 *
 * The `locale` prop is forwarded to `IntlayerClientProvider`.
 */
export const IntlProvider: typeof _IntlProvider = ({
  locale,
  children,
  messages: _messages,
  formats,
  timeZone,
  defaultRichTextElements,
  onError,
  ...rest
}) => {
  const intlObject = useMemo(
    () =>
      createIntlObject(locale as LocalesValues, undefined, {
        defaultRichTextElements: defaultRichTextElements as
          | Record<string, unknown>
          | undefined,
        onError: onError as ((error: Error) => void) | undefined,
        formats,
        timeZone,
      }),
    [locale, defaultRichTextElements, onError, formats, timeZone]
  );

  if (
    process.env.NODE_ENV === 'development' &&
    typeof _messages !== 'undefined'
  ) {
    const appLogger = getAppLogger({ log });
    appLogger(
      `${colorize('IntlProvider', CYAN)} do not pass the messages prop with intlayer. Messages are loaded automatically under the hood for bundle optimization reasons.`
    );
  }

  return (
    <IntlContext.Provider value={intlObject}>
      <IntlayerProvider locale={locale as LocalesValues} {...(rest as object)}>
        {children}
      </IntlayerProvider>
    </IntlContext.Provider>
  );
};
