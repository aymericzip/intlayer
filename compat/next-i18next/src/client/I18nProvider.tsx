'use client';

import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { I18nProvider as UpstreamI18nProvider } from 'next-i18next/client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { IntlayerProvider } from 'react-intlayer';
import {
  applyNextI18nextConfig,
  type NextI18nextConfig,
} from '../nextI18nextConfig';

/** The `[lng]` / `[locale]` route param, when the route has one. */
const useRouteLanguage = (): string | undefined => {
  const params = useParams();

  if (typeof params?.lng === 'string') return params.lng;
  if (typeof params?.locale === 'string') return params.locale;
  return undefined;
};

/** Follows the route's language param after hydration, like upstream. */
const RouteLanguageSync = ({
  activeLanguage,
  onRouteLanguage,
}: {
  activeLanguage: string;
  onRouteLanguage: (language: string) => void;
}) => {
  const routeLanguage = useRouteLanguage();

  useEffect(() => {
    if (routeLanguage && routeLanguage !== activeLanguage) {
      onRouteLanguage(routeLanguage);
    }
  }, [routeLanguage, activeLanguage, onRouteLanguage]);

  return null;
};

/**
 * Drop-in for next-i18next's App Router `I18nProvider`.
 *
 * Mounts `IntlayerProvider` on `language`, then follows the `[lng]` /
 * `[locale]` route param and `i18n.changeLanguage()`. `defaultNS` and
 * `i18nextOptions` configure `useT` / `useTranslation` as upstream.
 *
 * `resources`, `use`, `localePath` and the other loading props are accepted
 * for API compatibility only: dictionaries are compiled by intlayer.
 */
export const I18nProvider: typeof UpstreamI18nProvider = ({
  children,
  language,
  defaultNS = 'common',
  i18nextOptions = {},
}) => {
  // Created once, like upstream's instance: re-renders do not re-run init().
  useState(() => {
    applyNextI18nextConfig({
      ...i18nextOptions,
      defaultNS,
      fallbackNS: defaultNS,
    } as NextI18nextConfig);
  });

  const [activeLanguage, setActiveLanguage] = useState(language);
  const [previousLanguage, setPreviousLanguage] = useState(language);

  // Adopt a new `language` prop during render, as upstream does on change.
  if (language !== previousLanguage) {
    setPreviousLanguage(language);
    setActiveLanguage(language);
  }

  return (
    <IntlayerProvider
      locale={activeLanguage as LocalesValues}
      setLocale={setActiveLanguage}
    >
      {children}
      {typeof window !== 'undefined' && (
        <RouteLanguageSync
          activeLanguage={activeLanguage}
          onRouteLanguage={setActiveLanguage}
        />
      )}
    </IntlayerProvider>
  );
};
