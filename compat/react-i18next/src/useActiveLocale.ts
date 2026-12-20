'use client';

import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocale } from 'react-intlayer';
import {
  getI18n,
  getInstanceLanguage,
  subscribeToInstanceLanguage,
} from './globalI18n';

export type ActiveLocale = {
  /** Locale the compat hooks translate with. */
  locale: LocalesValues;
  /** Sets the provider's locale (and its storage). */
  setLocale: (newLocale: LocalesValues) => void;
  /** Configured locales. */
  availableLocales: LocalesValues[];
};

type TrackedLocales = {
  providerLocale: LocalesValues;
  instanceLanguage: string | undefined;
  /** Whether the instance changed language last, so its language applies. */
  followsInstance: boolean;
};

/**
 * Locale of the compat hooks: the Intlayer provider's, or the registered
 * i18next instance's once set (`init({ lng })`, `changeLanguage()`), whichever
 * changed last. Each side is then synced to the other, so `i18n.language`
 * and the provider (routing, storage) agree.
 *
 * An instance language that is not a configured locale is ignored.
 */
export const useActiveLocale = (): ActiveLocale => {
  const {
    locale: providerLocale,
    setLocale: setProviderLocale,
    availableLocales,
  } = useLocale();

  const instanceLanguage = useSyncExternalStore(
    subscribeToInstanceLanguage,
    getInstanceLanguage,
    getInstanceLanguage
  );
  const configuredInstanceLanguage =
    instanceLanguage && availableLocales?.map(String).includes(instanceLanguage)
      ? instanceLanguage
      : undefined;

  const [trackedLocales, setTrackedLocales] = useState<TrackedLocales>(() => ({
    providerLocale,
    instanceLanguage: configuredInstanceLanguage,
    followsInstance: configuredInstanceLanguage !== undefined,
  }));

  // Adjusted during render, so a change never commits with the stale locale
  const instanceChanged =
    configuredInstanceLanguage !== trackedLocales.instanceLanguage;
  const providerChanged = providerLocale !== trackedLocales.providerLocale;
  let followsInstance = trackedLocales.followsInstance;
  if (instanceChanged)
    followsInstance = configuredInstanceLanguage !== undefined;
  else if (providerChanged) followsInstance = false;

  if (instanceChanged || providerChanged) {
    setTrackedLocales({
      providerLocale,
      instanceLanguage: configuredInstanceLanguage,
      followsInstance,
    });
  }

  const locale = (
    followsInstance && configuredInstanceLanguage
      ? configuredInstanceLanguage
      : providerLocale
  ) as LocalesValues;

  useEffect(() => {
    if (locale !== providerLocale) {
      setProviderLocale(locale);
      return;
    }

    // Read live: another hook may have synced the instance in this commit
    const currentInstanceLanguage = getInstanceLanguage();
    const instance = getI18n();
    if (
      currentInstanceLanguage !== undefined &&
      currentInstanceLanguage !== locale &&
      typeof instance?.changeLanguage === 'function'
    ) {
      void instance.changeLanguage(locale);
    }
  }, [locale, providerLocale, setProviderLocale]);

  return {
    locale,
    setLocale: setProviderLocale,
    availableLocales: (availableLocales ?? []) as LocalesValues[],
  };
};
