import { log } from '@intlayer/config/built';
import { CYAN } from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import type { serverSideTranslations as UpstreamServerSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import {
  applyNextI18nextConfig,
  type NextI18nextConfig,
} from './nextI18nextConfig';

/**
 * Drop-in replacement for next-i18next's `serverSideTranslations`.
 *
 * In next-i18next this function loads translation JSON files and injects
 * them as `_nextI18Next` props so `useTranslation` can hydrate on the client.
 *
 * With Intlayer all dictionaries are compiled at build time so no runtime
 * loading is needed. This function returns the minimal shape expected by
 * `appWithTranslation` / `useTranslation` for drop-in compatibility, and
 * applies the config server-side (e.g. its `fallbackNS`).
 *
 * @deprecated serverSideTranslations has no use case with intlayer.
 * Dictionaries are compiled at build time and loaded automatically.
 *
 * @param locale - The active locale (e.g. from `getStaticProps` context).
 * @param namespacesRequired - Namespace list; recorded but not loaded.
 * @param configOverride - Config override; applied and serialized for the
 * client. Without it, `next-i18next.config.js` read at build time applies.
 *
 * @example
 * ```ts
 * export const getStaticProps = async ({ locale }) => ({
 *   props: {
 *     ...(await serverSideTranslations(locale, ['common'])),
 *   },
 * });
 * ```
 */
export const serverSideTranslations: typeof UpstreamServerSideTranslations =
  async (locale, namespacesRequired, configOverride) => {
    if (process.env.NODE_ENV === 'development') {
      const appLogger = getAppLogger({ log });
      appLogger(
        `${colorize('serverSideTranslations', CYAN)} has no use case with intlayer. Dictionaries are compiled at build time and loaded automatically under the hood.`
      );
    }

    applyNextI18nextConfig(configOverride as NextI18nextConfig | undefined);

    return {
      _nextI18Next: {
        initialLocale: locale,
        initialI18nStore: {},
        ns: namespacesRequired
          ? [namespacesRequired].flat().map(String)
          : ['common'],
        userConfig: configOverride ?? null,
      },
    };
  };
