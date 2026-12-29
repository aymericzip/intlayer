import { describe, expect, it, vi } from 'bun:test';
import type { NextConfig } from 'next';

let intlayerOptions: { override?: { routing?: { storage?: unknown } } } = {};
let customConfiguration: { routing?: { storage?: string } } | undefined;

vi.mock('next-intlayer/server', () => ({
  withIntlayer: async (
    nextConfig: NextConfig,
    options: typeof intlayerOptions
  ) => {
    intlayerOptions = options;
    return nextConfig;
  },
}));

vi.mock('@intlayer/config/node', () => ({
  // The resolved configuration always holds a storage
  getConfigurationAndFilePath: () => ({
    configuration: {
      system: { baseDir: process.cwd() },
      routing: { storage: ['cookie', 'header'] },
    },
    customConfiguration,
  }),
}));

vi.mock('@intlayer/config/logger', () => ({
  colorize: (text: string) => text,
  getAppLogger: () => () => undefined,
}));

vi.mock('@intlayer/engine/utils', () => ({
  runOnce: () => undefined,
}));

const { createNextIntlPlugin, TRANSPILED_PACKAGES } = await import('./index');

type WebpackConfig = { resolve: { alias: Record<string, string> } };

/** Runs the plugin's `webpack` hook on an empty config and returns its aliases. */
const getWebpackAliases = (nextConfig: NextConfig): Record<string, string> => {
  const webpack = nextConfig.webpack as unknown as (
    config: WebpackConfig,
    options: Record<string, unknown>
  ) => WebpackConfig;
  return webpack({ resolve: { alias: {} } }, {}).resolve.alias;
};

describe('createNextIntlPlugin', () => {
  it('keeps the NEXT_LOCALE cookie unless the project sets a storage', async () => {
    customConfiguration = { routing: {} };
    await createNextIntlPlugin()({});

    expect(intlayerOptions.override?.routing?.storage).toEqual([
      { type: 'cookie', name: 'NEXT_LOCALE' },
      { type: 'header', name: 'x-intlayer-locale' },
    ]);

    customConfiguration = { routing: { storage: 'cookie' } };
    await createNextIntlPlugin()({});

    expect(intlayerOptions.override).toBeUndefined();
  });

  it('bundles next-intl and its compat so Pages Router does not externalize them', async () => {
    const nextConfig = await createNextIntlPlugin()({
      transpilePackages: ['some-package', 'next-intl'],
    });

    expect(TRANSPILED_PACKAGES).toEqual(['next-intl', '@intlayer/next-intl']);
    expect(nextConfig.transpilePackages).toEqual([
      'some-package',
      ...TRANSPILED_PACKAGES,
    ]);
  });

  it('uses exact-match webpack aliases so other subpaths are left alone', async () => {
    const nextConfig = await createNextIntlPlugin()({});
    const webpackAliases = getWebpackAliases(nextConfig);

    expect(Object.keys(webpackAliases)).toEqual([
      'next-intl/server$',
      'next-intl/routing$',
      'next-intl/navigation$',
      'next-intl/middleware$',
      'next-intl$',
    ]);
  });
});
