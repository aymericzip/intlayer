import { describe, expect, it, vi } from 'bun:test';
import type { NextConfig } from 'next';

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

const mockReadRuntimeOptions = vi.hoisted(() =>
  vi.fn((_i18nConfigPath?: string) => undefined)
);

vi.mock('./readNextI18nextConfig', () => ({
  NEXT_I18NEXT_CONFIG_ENV_KEY: 'INTLAYER_NEXT_I18NEXT_CONFIG',
  readNextI18nextRuntimeOptions: mockReadRuntimeOptions,
}));

/** What the mocked version check answers; set per test. */
let isRootParamsSupported = false;

vi.mock('./getIsRootParamsSupported', () => ({
  getIsRootParamsSupported: () => isRootParamsSupported,
  getProjectNextVersion: () => '16.0.0',
}));

const {
  createNextI18nPlugin,
  withI18next,
  withNextI18n,
  ROOT_PARAM_ALIAS_ENTRY,
  TRANSPILED_PACKAGES,
} = await import('./index');

type WebpackConfig = { resolve: { alias: Record<string, string> } };

/** Runs the plugin's `webpack` hook on an empty config and returns its aliases. */
const getWebpackAliases = (nextConfig: NextConfig): Record<string, string> => {
  const webpack = nextConfig.webpack as unknown as (
    config: WebpackConfig,
    options: Record<string, unknown>
  ) => WebpackConfig;
  return webpack({ resolve: { alias: {} } }, {}).resolve.alias;
};

describe('withNextI18n', () => {
  it('bundles the original and compat packages so Pages Router does not externalize them', async () => {
    const nextConfig = await withNextI18n({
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

  it('aliases every upstream subpath to the matching compat file', async () => {
    const nextConfig = await withNextI18n({});
    const webpackAliases = getWebpackAliases(nextConfig);
    const turbopackAliases = nextConfig.turbopack?.resolveAlias ?? {};

    const expectedTargets: Record<string, string> = {
      'next-i18next': 'next-i18next/dist/esm/index.mjs',
      'next-i18next/client': 'next-i18next/dist/esm/client/index.mjs',
      'next-i18next/icu': 'next-i18next/dist/esm/icu/index.mjs',
      'next-i18next/mf2': 'next-i18next/dist/esm/mf2/index.mjs',
      'next-i18next/middleware': 'next-i18next/dist/esm/proxy/index.mjs',
      'next-i18next/proxy': 'next-i18next/dist/esm/proxy/index.mjs',
      'next-i18next/pages': 'next-i18next/dist/esm/pages/index.mjs',
      'next-i18next/pages/serverSideTranslations':
        'next-i18next/dist/esm/pages/serverSideTranslations.mjs',
      'next-i18next/serverSideTranslations':
        'next-i18next/dist/esm/pages/serverSideTranslations.mjs',
      'next-i18next/server': 'next-i18next/dist/esm/server/index.mjs',
      'react-i18next/TransWithoutContext':
        'react-i18next/dist/esm/TransWithoutContext.mjs',
      'react-i18next/IcuTransWithoutContext':
        'react-i18next/dist/esm/IcuTransWithoutContext.mjs',
      'react-i18next/initReactI18next':
        'react-i18next/dist/esm/initReactI18next.mjs',
    };

    for (const [request, target] of Object.entries(expectedTargets)) {
      expect(webpackAliases[`${request}$`]?.replaceAll('\\', '/')).toMatch(
        new RegExp(`/${target}$`)
      );
      // Turbopack aliases are relative to the project root (here, this package).
      const distPath = target.slice(target.indexOf('/dist/'));
      expect(turbopackAliases[request]).toMatch(new RegExp(`${distPath}$`));
    }
  });

  it('uses exact-match webpack aliases so other subpaths are left alone', async () => {
    const nextConfig = await withNextI18n({});
    const webpackAliases = getWebpackAliases(nextConfig);

    for (const key of Object.keys(webpackAliases)) {
      expect(key.endsWith('$')).toBe(true);
    }
  });

  it('keeps a custom webpack hook', async () => {
    const customWebpack = vi.fn((config: WebpackConfig) => config);
    const nextConfig = await withNextI18n({
      webpack: customWebpack as unknown as NextConfig['webpack'],
    });

    getWebpackAliases(nextConfig);

    expect(customWebpack).toHaveBeenCalledOnce();
  });

  it('keeps the default root-param reader when Next.js has no root params', async () => {
    isRootParamsSupported = false;
    const nextConfig = await withNextI18n({});

    expect(
      getWebpackAliases(nextConfig)[`${ROOT_PARAM_ALIAS_ENTRY.request}$`]
    ).toBeUndefined();
    expect(
      nextConfig.turbopack?.resolveAlias?.[ROOT_PARAM_ALIAS_ENTRY.request]
    ).toBeUndefined();
  });

  it('swaps in the next/root-params reader when Next.js supports it', async () => {
    isRootParamsSupported = true;
    const nextConfig = await withNextI18n({});
    isRootParamsSupported = false;

    const readerPath = /\/dist\/esm\/server\/readNextRootParam\.mjs$/;
    expect(
      getWebpackAliases(nextConfig)[
        `${ROOT_PARAM_ALIAS_ENTRY.request}$`
      ]?.replaceAll('\\', '/')
    ).toMatch(readerPath);
    expect(
      nextConfig.turbopack?.resolveAlias?.[ROOT_PARAM_ALIAS_ENTRY.request]
    ).toMatch(readerPath);
  });

  it('accepts a promise, as withIntlayer does', async () => {
    const nextConfig = await withNextI18n(
      Promise.resolve({ reactStrictMode: true })
    );

    expect(nextConfig.reactStrictMode).toBe(true);
  });

  it('reads the next-i18next config from a custom path', async () => {
    await withNextI18n({}, { i18nConfigPath: './custom.config.js' });
    expect(mockReadRuntimeOptions).toHaveBeenLastCalledWith(
      './custom.config.js'
    );

    await createNextI18nPlugin('./factory.config.js')({});
    expect(mockReadRuntimeOptions).toHaveBeenLastCalledWith(
      './factory.config.js'
    );
  });

  it('keeps the deprecated names working', async () => {
    const expectedAliases = getWebpackAliases(await withNextI18n({}));

    expect(getWebpackAliases(await withI18next({}))).toEqual(expectedAliases);
    expect(getWebpackAliases(await createNextI18nPlugin()({}))).toEqual(
      expectedAliases
    );
  });
});
