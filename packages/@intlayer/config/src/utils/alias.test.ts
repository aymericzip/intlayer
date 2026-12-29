import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getAlias } from './alias';

const configuration = {
  system: {
    outputFormat: ['esm', 'cjs'],
    baseDir: '/project',
    mainDir: '/project/.intlayer/main',
    configDir: '/project/.intlayer/config',
  },
} as IntlayerConfig;

describe('getAlias', () => {
  it('maps every @intlayer/entry subpath and the config to the generated files', () => {
    expect(getAlias({ configuration })).toEqual({
      '@intlayer/entry/unmerged': '.intlayer/main/unmerged_dictionaries.mjs',
      '@intlayer/entry/remote': '.intlayer/main/remote_dictionaries.mjs',
      '@intlayer/entry/dynamic': '.intlayer/main/dynamic_dictionaries.mjs',
      '@intlayer/entry/fetch': '.intlayer/main/fetch_dictionaries.mjs',
      '@intlayer/entry/db-functions': '.intlayer/main/database_functions.mjs',
      '@intlayer/entry/db-tables': '.intlayer/main/database_tables.mjs',
      '@intlayer/entry/flags': '.intlayer/main/flags.mjs',
      '@intlayer/entry': '.intlayer/main/dictionaries.mjs',
      '@intlayer/config/built': '.intlayer/config/configuration.mjs',
    });
  });

  it('maps the flags and database functions entries even when unused', () => {
    // Without them, the bare `@intlayer/entry` alias would capture these
    // subpaths by prefix
    const alias = getAlias({
      configuration: { ...configuration, flags: {} } as IntlayerConfig,
    });

    expect(alias).toHaveProperty(
      '@intlayer/entry/flags',
      '.intlayer/main/flags.mjs'
    );
    expect(alias).toHaveProperty(
      '@intlayer/entry/db-functions',
      '.intlayer/main/database_functions.mjs'
    );
  });

  it('lists the bare @intlayer/entry key after all of its subpaths', () => {
    // webpack and Vite match string aliases by prefix and stop at the first
    // hit: a bare-root key listed first would hijack every subpath request.
    const keys = Object.keys(getAlias({ configuration }));
    const rootIndex = keys.indexOf('@intlayer/entry');
    const subpathIndexes = keys
      .filter((key) => key.startsWith('@intlayer/entry/'))
      .map((key) => keys.indexOf(key));

    expect(subpathIndexes).toHaveLength(7);
    expect(Math.max(...subpathIndexes)).toBeLessThan(rootIndex);
  });

  it('honours the requested format and applies the formatter', () => {
    const alias = getAlias({
      configuration,
      format: 'cjs',
      formatter: (value) => `/abs/${value}`,
    });

    expect(alias['@intlayer/entry']).toBe(
      '/abs/.intlayer/main/dictionaries.cjs'
    );
    expect(alias['@intlayer/config/built']).toBe(
      '/abs/.intlayer/config/configuration.cjs'
    );
  });
});
