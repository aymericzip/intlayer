import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { nextjsRewrite } from 'intlayer/routing';
import { z } from 'zod';
import {
  createModuleAugmentation,
  formatBasePath,
  formatDomains,
  formatFlagRegistryInterface,
  formatRewriteRules,
  isDatabaseRegistryUpToDate,
  isFlagRegistryUpToDate,
} from './createModuleAugmentation';

describe('formatRewriteRules', () => {
  it('should emit nothing when no rewrite is declared', () => {
    expect(formatRewriteRules(undefined)).toBe('');
    expect(formatRewriteRules({})).toBe('');
  });

  it('should emit the normalized url rules of a formatted rewrite', () => {
    const rewrite = nextjsRewrite({
      '/[locale]/tests': { fr: '/[locale]/essais' },
      '/[locale]/product/[id]': { fr: '/[locale]/produit/[id]' },
    });

    expect(formatRewriteRules(rewrite)).toBe(
      "; rewrite: { '/tests': { 'fr': '/essais' }; '/product/:id': { 'fr': '/produit/:id' } }"
    );
  });

  it('should normalize the legacy record format', () => {
    expect(formatRewriteRules({ '/about': { fr: '/a-propos' } })).toBe(
      "; rewrite: { '/about': { 'fr': '/a-propos' } }"
    );
  });
});

describe('formatBasePath', () => {
  it('should emit nothing when no base path is declared', () => {
    expect(formatBasePath(undefined)).toBe('');
    expect(formatBasePath('')).toBe('');
    expect(formatBasePath('/')).toBe('');
  });

  it('should emit the normalized base path', () => {
    expect(formatBasePath('app/')).toBe("; basePath: '/app'");
  });
});

describe('formatDomains', () => {
  it('should emit nothing when no domain is declared', () => {
    expect(formatDomains(undefined)).toBe('');
    expect(formatDomains({})).toBe('');
  });

  it('should normalize a bare hostname to an https origin', () => {
    expect(formatDomains({ zh: 'intlayer.cn' })).toBe(
      "; domains: { 'zh': { origin: 'https://intlayer.cn'; exclusive: true } }"
    );
  });

  it('should keep an explicit protocol', () => {
    expect(formatDomains({ zh: 'http://intlayer.cn' })).toBe(
      "; domains: { 'zh': { origin: 'http://intlayer.cn'; exclusive: true } }"
    );
  });

  it('should mark locales sharing a hostname as non-exclusive', () => {
    expect(
      formatDomains({
        en: 'intlayer.org',
        fr: 'https://intlayer.org',
        zh: 'intlayer.cn',
      })
    ).toBe(
      "; domains: { 'en': { origin: 'https://intlayer.org'; exclusive: false }; " +
        "'fr': { origin: 'https://intlayer.org'; exclusive: false }; " +
        "'zh': { origin: 'https://intlayer.cn'; exclusive: true } }"
    );
  });

  it('should skip empty domain values', () => {
    expect(formatDomains({ en: '', zh: 'intlayer.cn' })).toBe(
      "; domains: { 'zh': { origin: 'https://intlayer.cn'; exclusive: true } }"
    );
  });
});

describe('isDatabaseRegistryUpToDate', () => {
  let outputDir: string;

  beforeEach(async () => {
    outputDir = await mkdtemp(join(tmpdir(), 'intlayer-database-registry-'));
  });

  afterEach(async () => {
    await rm(outputDir, { recursive: true, force: true });
  });

  const createConfiguration = (
    schemas: Record<string, z.ZodType>,
    tables: Record<string, object>
  ) =>
    ({
      internationalization: {
        locales: ['en', 'fr'],
        requiredLocales: [],
        strictMode: 'inclusive',
        defaultLocale: 'en',
      },
      editor: { enabled: false },
      routing: { mode: 'prefix-no-default' },
      system: {
        baseDir: outputDir,
        moduleAugmentationDir: join(outputDir, 'types'),
        typesDir: join(outputDir, 'dictionaryTypes'),
      },
      schemas,
      database: { tables },
    }) as unknown as IntlayerConfig;

  const item = z.object({ title: z.string(), price: z.number() });

  it('is false until the types are written', async () => {
    const configuration = createConfiguration({ item }, { item: {} });

    expect(await isDatabaseRegistryUpToDate(configuration)).toBe(false);

    await createModuleAugmentation(configuration);

    expect(await isDatabaseRegistryUpToDate(configuration)).toBe(true);
    expect(
      await readFile(join(outputDir, 'types', 'intlayer.d.ts'), 'utf8')
    ).toContain('"item": {');
  });

  it('is false once a table is added to database.tables', async () => {
    const cartLine = z.object({ quantity: z.number() });

    await createModuleAugmentation(
      createConfiguration({ item, cartLine }, { item: {} })
    );

    expect(
      await isDatabaseRegistryUpToDate(
        createConfiguration({ item, cartLine }, { item: {}, cartLine: {} })
      )
    ).toBe(false);
  });

  it('is false once a field becomes translatable', async () => {
    // Same zod definition: only the metadata of `translatable()` differs.
    const translatableItem = z.object({
      title: z.string().meta({ intlayer: { translatable: true } }),
      price: z.number(),
    });

    await createModuleAugmentation(createConfiguration({ item }, { item: {} }));

    expect(
      await isDatabaseRegistryUpToDate(
        createConfiguration({ item: translatableItem }, { item: {} })
      )
    ).toBe(false);
  });

  it('follows the functions of the .db files', async () => {
    const configuration = createConfiguration({ item }, { item: {} });
    const databaseFunctions = [
      { key: 'blog', name: 'add', filePath: join(outputDir, 'src/a.db.ts') },
      { key: 'item', name: 'buy', filePath: join(outputDir, 'src/b.db.mts') },
    ];

    await createModuleAugmentation(configuration, databaseFunctions);

    const types = await readFile(
      join(outputDir, 'types', 'intlayer.d.ts'),
      'utf8'
    );

    expect(types).toContain('add: typeof import("../src/a.db").add;');
    expect(types).toContain('buy: typeof import("../src/b.db.mjs").buy;');
    expect(types).toContain(
      [
        "  export const blog: import('@intlayer/db/table').DatabaseExport<'blog'>;",
        "  export const item: import('@intlayer/db/table').DatabaseExport<'item'>;",
      ].join('\n')
    );
    expect(
      await isDatabaseRegistryUpToDate(configuration, databaseFunctions)
    ).toBe(true);
    expect(
      await isDatabaseRegistryUpToDate(
        configuration,
        databaseFunctions.slice(0, 1)
      )
    ).toBe(false);
  });
});

describe('formatFlagRegistryInterface', () => {
  it('types a boolean flag as boolean and a string flag as the union of its values', () => {
    expect(
      formatFlagRegistryInterface({
        flags: {
          'new-checkout': { type: 'boolean', default: true },
          layout: { type: 'string', values: ['grid', 'list'] },
        },
      })
    ).toBe(
      '  interface __FlagRegistry {\n    "new-checkout": boolean;\n    "layout": "grid" | "list";\n  }\n\n'
    );
  });

  it('emits an empty registry without flags', () => {
    expect(formatFlagRegistryInterface({})).toBe(
      '  interface __FlagRegistry {\n\n  }\n\n'
    );
  });
});

describe('isFlagRegistryUpToDate', () => {
  let outputDir: string;

  beforeEach(async () => {
    outputDir = await mkdtemp(join(tmpdir(), 'intlayer-flag-registry-'));
  });

  afterEach(async () => {
    await rm(outputDir, { recursive: true, force: true });
  });

  const createConfiguration = (flags: IntlayerConfig['flags']) =>
    ({
      internationalization: {
        locales: ['en'],
        requiredLocales: [],
        strictMode: 'inclusive',
        defaultLocale: 'en',
      },
      editor: { enabled: false },
      routing: { mode: 'prefix-no-default' },
      system: {
        moduleAugmentationDir: join(outputDir, 'types'),
        typesDir: join(outputDir, 'dictionaryTypes'),
      },
      flags,
    }) as unknown as IntlayerConfig;

  it('is false until the types are written, and once a value is added', async () => {
    const configuration = createConfiguration({
      layout: { type: 'string', values: ['grid'] },
    });

    expect(await isFlagRegistryUpToDate(configuration)).toBe(false);

    await createModuleAugmentation(configuration);

    expect(await isFlagRegistryUpToDate(configuration)).toBe(true);
    expect(
      await isFlagRegistryUpToDate(
        createConfiguration({
          layout: { type: 'string', values: ['grid', 'list'] },
        })
      )
    ).toBe(false);
  });
});
