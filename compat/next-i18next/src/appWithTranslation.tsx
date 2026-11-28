import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { appWithTranslation as _appWithTranslation } from 'next-i18next/pages';
import { IntlayerProvider } from 'next-intlayer';
import type * as React from 'react';
import {
  applyNextI18nextConfig,
  type NextI18nextConfig,
} from './nextI18nextConfig';

/**
 * Drop-in replacement for next-i18next's `appWithTranslation` HOC.
 *
 * Wraps the Next.js `App` component in `IntlayerProvider` and passes the
 * active locale from `_nextI18Next.initialLocale` or the Next.js router.
 *
 * The next-i18next config — `configOverride`, else the `userConfig` serialized
 * by `serverSideTranslations`, else `next-i18next.config.js` read at build
 * time — is applied before the page renders, so `useTranslation` honors its
 * `fallbackNS`.
 *
 * @example
 * ```tsx
 * export default appWithTranslation(MyApp, nextI18NextConfig);
 * ```
 */
export const appWithTranslation: typeof _appWithTranslation = (
  WrappedApp,
  configOverride?
) => {
  const AppWithTranslation = (
    props: React.ComponentProps<typeof WrappedApp> & {
      pageProps: {
        _nextI18Next?: {
          initialLocale?: string;
          userConfig?: NextI18nextConfig | null;
        };
        [key: string]: unknown;
      };
      router?: { locale?: string };
    }
  ) => {
    const locale: string | undefined =
      props.pageProps?._nextI18Next?.initialLocale ?? props.router?.locale;

    // Applied during render, before any `useTranslation` below reads it.
    applyNextI18nextConfig(
      (configOverride as NextI18nextConfig | null | undefined) ??
        props.pageProps?._nextI18Next?.userConfig
    );

    return (
      <IntlayerProvider locale={locale as LocalesValues}>
        <WrappedApp {...props} />
      </IntlayerProvider>
    );
  };

  AppWithTranslation.displayName = `appWithTranslation(${
    WrappedApp.displayName ?? WrappedApp.name ?? 'App'
  })`;

  return AppWithTranslation as unknown as ReturnType<
    typeof _appWithTranslation
  >;
};
