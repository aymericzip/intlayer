// @vitest-environment node
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Plain function, not `vi.fn`: this package's vitest config resets mocks
// before each test. The provider is irrelevant here; only the config is.
vi.mock('next-intlayer', () => ({
  IntlayerProvider: ({ children }: { children: ReactNode }) => children,
}));

/** Fresh module graph per test, so the i18n singleton starts unconfigured. */
const loadModules = async () => {
  const { i18next } = await import('@intlayer/i18next');
  const { getI18n } = await import('@intlayer/react-i18next');
  const { applyNextI18nextConfig } = await import('./nextI18nextConfig');
  const { appWithTranslation } = await import('./appWithTranslation');
  const { serverSideTranslations } = await import('./serverSideTranslations');
  const { renderToString } = await import('react-dom/server');

  return {
    i18next,
    getI18n,
    applyNextI18nextConfig,
    appWithTranslation,
    serverSideTranslations,
    renderToString,
  };
};

describe('applyNextI18nextConfig', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    delete process.env.INTLAYER_NEXT_I18NEXT_CONFIG;
  });

  it('registers the config under next-i18next defaults', async () => {
    const { i18next, getI18n, applyNextI18nextConfig } = await loadModules();

    applyNextI18nextConfig({
      fallbackNS: 'shared',
      i18n: { defaultLocale: 'en', locales: ['en', 'fr'] },
    });

    expect(getI18n()).toBe(i18next);
    expect(i18next.options.fallbackNS).toBe('shared');
    expect(i18next.options.defaultNS).toBe('common');
    expect(i18next.options.interpolation?.escapeValue).toBe(false);
    expect(i18next.options).not.toHaveProperty('i18n');
  });

  it('keeps the interpolation options of the user config', async () => {
    const { i18next, applyNextI18nextConfig } = await loadModules();

    applyNextI18nextConfig({ interpolation: { escapeValue: true } });

    expect(i18next.options.interpolation?.escapeValue).toBe(true);
  });

  it('falls back to the config inlined at build time', async () => {
    process.env.INTLAYER_NEXT_I18NEXT_CONFIG = JSON.stringify({
      fallbackNS: ['shared', 'common'],
    });
    const { i18next, getI18n, applyNextI18nextConfig } = await loadModules();

    applyNextI18nextConfig();

    expect(getI18n()).toBe(i18next);
    expect(i18next.options.fallbackNS).toEqual(['shared', 'common']);
  });
});

describe('next-i18next entry points apply the config', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  /** `appWithTranslation` props carrying a serialized `userConfig`. */
  const createAppProps = (userConfig: Record<string, unknown>) =>
    ({ pageProps: { _nextI18Next: { userConfig } } }) as unknown as Record<
      string,
      unknown
    >;

  /** Page that renders the `fallbackNS` seen by `useTranslation`. */
  const createPage = (getFallbackNamespace: () => unknown) => () => (
    <span>{JSON.stringify(getFallbackNamespace())}</span>
  );

  it('appWithTranslation applies the serialized userConfig before rendering', async () => {
    const { getI18n, appWithTranslation, renderToString } = await loadModules();
    const App = appWithTranslation(
      createPage(() => getI18n()?.options?.fallbackNS) as never
    );

    const html = renderToString(
      <App {...createAppProps({ fallbackNS: 'shared' })} />
    );

    expect(html).toContain('&quot;shared&quot;');
  });

  it('appWithTranslation prefers its configOverride', async () => {
    const { getI18n, appWithTranslation, renderToString } = await loadModules();
    const App = appWithTranslation(
      createPage(() => getI18n()?.options?.fallbackNS) as never,
      { fallbackNS: 'override', i18n: { defaultLocale: 'en', locales: ['en'] } }
    );

    const html = renderToString(
      <App {...createAppProps({ fallbackNS: 'shared' })} />
    );

    expect(html).toContain('&quot;override&quot;');
  });

  it('serverSideTranslations applies the config server-side and serializes it', async () => {
    const { i18next, serverSideTranslations } = await loadModules();
    const configOverride = { fallbackNS: 'shared' };

    const props = await serverSideTranslations('fr', ['app'], configOverride);

    expect(i18next.options.fallbackNS).toBe('shared');
    expect(props._nextI18Next.userConfig).toBe(configOverride);
  });
});

describe('readNextI18nextRuntimeOptions', () => {
  /** Writes a next-i18next config file and returns its path. */
  const writeConfigFile = (source: string): string => {
    const configPath = join(
      mkdtempSync(join(tmpdir(), 'next-i18next-config-')),
      'next-i18next.config.js'
    );
    writeFileSync(configPath, source);
    return configPath;
  };

  it('keeps only the options the runtime reads', async () => {
    const { readNextI18nextRuntimeOptions } =
      await import('./plugin/readNextI18nextConfig');
    const configPath = writeConfigFile(`module.exports = {
      i18n: { defaultLocale: 'en', locales: ['en', 'fr'] },
      fallbackNS: ['shared'],
      defaultNS: 'app',
      localePath: './public/locales',
      interpolation: { escapeValue: true, format: () => '' },
    };`);

    expect(readNextI18nextRuntimeOptions(configPath)).toEqual({
      fallbackNS: ['shared'],
      defaultNS: 'app',
      interpolation: { escapeValue: true },
    });
  });

  it('unwraps a transpiled default export', async () => {
    const { readNextI18nextRuntimeOptions } =
      await import('./plugin/readNextI18nextConfig');
    const configPath = writeConfigFile(
      `module.exports = { __esModule: true, default: { fallbackNS: 'shared' } };`
    );

    expect(readNextI18nextRuntimeOptions(configPath)).toEqual({
      fallbackNS: 'shared',
    });
  });

  it('returns undefined without a config file or runtime options', async () => {
    const { readNextI18nextRuntimeOptions } =
      await import('./plugin/readNextI18nextConfig');

    expect(
      readNextI18nextRuntimeOptions(join(tmpdir(), 'missing.config.js'))
    ).toBeUndefined();
    expect(
      readNextI18nextRuntimeOptions(
        writeConfigFile(`module.exports = { localePath: './locales' };`)
      )
    ).toBeUndefined();
  });
});
