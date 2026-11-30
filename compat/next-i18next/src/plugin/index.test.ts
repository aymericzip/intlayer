import type { NextConfig } from 'next';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next-intlayer/server', () => ({
  withIntlayer: async (nextConfig: NextConfig) => nextConfig,
}));

vi.mock('@intlayer/config/node', () => ({
  getConfiguration: () => ({ system: { baseDir: process.cwd() } }),
}));

vi.mock('@intlayer/config/logger', () => ({
  colorize: (text: string) => text,
  getAppLogger: () => () => undefined,
}));

vi.mock('@intlayer/engine/utils', () => ({
  runOnce: () => undefined,
}));

vi.mock('./readNextI18nextConfig', () => ({
  NEXT_I18NEXT_CONFIG_ENV_KEY: 'INTLAYER_NEXT_I18NEXT_CONFIG',
  readNextI18nextRuntimeOptions: () => undefined,
}));

const { createNextI18nPlugin, TRANSPILED_PACKAGES } = await import('./index');

type WebpackConfig = { resolve: { alias: Record<string, string> } };

/** Runs the plugin's `webpack` hook on an empty config and returns its aliases. */
const getWebpackAliases = (nextConfig: NextConfig): Record<string, string> => {
  const webpack = nextConfig.webpack as unknown as (
    config: WebpackConfig,
    options: Record<string, unknown>
  ) => WebpackConfig;
  return webpack({ resolve: { alias: {} } }, {}).resolve.alias;
};

describe('createNextI18nPlugin', () => {
  it('bundles the original and compat packages so Pages Router does not externalize them', async () => {
    const nextConfig = await createNextI18nPlugin()({
      transpilePackages: ['some-package', 'next-i18next'],
    });

    expect(TRANSPILED_PACKAGES).toEqual([
      'next-i18next',
      '@intlayer/next-i18next',
      'react-i18next',
      '@intlayer/react-i18next',
      'i18next',
      '@intlayer/i18next',
    ]);
    expect(nextConfig.transpilePackages).toEqual([
      'some-package',
      ...TRANSPILED_PACKAGES,
    ]);
  });

  it('aliases the next-i18next Pages Router subpaths to the compat root', async () => {
    const nextConfig = await createNextI18nPlugin()({});
    const webpackAliases = getWebpackAliases(nextConfig);
    const turbopackAliases = nextConfig.turbopack?.resolveAlias ?? {};

    const subpaths = [
      'next-i18next/pages',
      'next-i18next/pages/serverSideTranslations',
      'next-i18next/serverSideTranslations',
    ];

    for (const subpath of subpaths) {
      expect(webpackAliases[`${subpath}$`]).toBe(
        webpackAliases['next-i18next$']
      );
      expect(turbopackAliases[subpath]).toBe(turbopackAliases['next-i18next']);
    }
  });

  it('uses exact-match webpack aliases so other subpaths are left alone', async () => {
    const nextConfig = await createNextI18nPlugin()({});
    const webpackAliases = getWebpackAliases(nextConfig);

    for (const key of Object.keys(webpackAliases)) {
      expect(key.endsWith('$')).toBe(true);
    }
  });

  it('keeps a custom webpack hook', async () => {
    const customWebpack = vi.fn((config: WebpackConfig) => config);
    const nextConfig = await createNextI18nPlugin()({
      webpack: customWebpack as unknown as NextConfig['webpack'],
    });

    getWebpackAliases(nextConfig);

    expect(customWebpack).toHaveBeenCalledOnce();
  });
});
