import { i18next } from '@intlayer/i18next';
import { setI18n } from '@intlayer/react-i18next';
import type { InitOptions } from 'i18next';

/** A next-i18next config: i18next options plus Next.js' `i18n` locale block. */
export type NextI18nextConfig = InitOptions & { i18n?: unknown };

/** i18next options next-i18next applies under the user's config. */
const NEXT_I18NEXT_DEFAULT_OPTIONS = {
  defaultNS: 'common',
  interpolation: { escapeValue: false },
} satisfies InitOptions;

/** Configs already applied, so re-renders do not re-run `init()`. */
const appliedConfigs = new WeakSet<object>();

/** Stands for "no config given anywhere": the defaults still apply once. */
const EMPTY_CONFIG: NextI18nextConfig = {};

let buildTimeConfig: NextI18nextConfig | undefined;

/**
 * The next-i18next options the compat Next.js plugin read from
 * `next-i18next.config.js` and inlined through `env` at build time.
 *
 * The `process.env.INTLAYER_NEXT_I18NEXT_CONFIG` expression must stay literal
 * so the bundler can replace it (see `src/plugin/readNextI18nextConfig.ts`).
 */
const getBuildTimeConfig = (): NextI18nextConfig | undefined => {
  if (buildTimeConfig) return buildTimeConfig;

  const serializedConfig = process.env.INTLAYER_NEXT_I18NEXT_CONFIG;
  if (!serializedConfig) return undefined;

  buildTimeConfig = JSON.parse(serializedConfig) as NextI18nextConfig;
  return buildTimeConfig;
};

/**
 * Applies a next-i18next config to the i18n instance the compat serves (the
 * `i18n` export) and registers it for `useTranslation`, which reads its
 * `fallbackNS`.
 *
 * Mirrors next-i18next's `createConfig`: its defaults (`defaultNS: 'common'`,
 * `interpolation.escapeValue: false`) sit under the user's options, and the
 * Next.js `i18n` block is left out. Without a config, the one inlined at build
 * time from `next-i18next.config.js` is used.
 *
 * @param config - `appWithTranslation` / `serverSideTranslations` override, or
 * the `userConfig` serialized into `_nextI18Next`.
 */
export const applyNextI18nextConfig = (
  config?: NextI18nextConfig | null
): void => {
  const userConfig = config ?? getBuildTimeConfig() ?? EMPTY_CONFIG;
  if (appliedConfigs.has(userConfig)) return;
  appliedConfigs.add(userConfig);

  const { i18n: _nextLocaleConfig, ...i18nextOptions } = userConfig;

  // `init()` merges synchronously; nothing is loaded, so the promise is moot.
  i18next.init({
    ...NEXT_I18NEXT_DEFAULT_OPTIONS,
    ...i18nextOptions,
    interpolation: {
      ...NEXT_I18NEXT_DEFAULT_OPTIONS.interpolation,
      ...i18nextOptions.interpolation,
    },
  });
  setI18n(i18next);
};
