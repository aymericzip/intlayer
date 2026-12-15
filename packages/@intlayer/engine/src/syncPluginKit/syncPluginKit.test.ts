import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { t } from '@intlayer/core/transpiler';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { writeMergedDictionaries } from '../buildIntlayerDictionary/writeMergedDictionary';
import { writeUnmergedDictionaries } from '../buildIntlayerDictionary/writeUnmergedDictionary';
import { createFileAdapter } from './createFileAdapter';
import { createSyncPlugin } from './createSyncPlugin';
import type { FormatCodec } from './types';

const jsonCodec: FormatCodec = {
  parse: (raw) => JSON.parse(raw),
  serialize: (content) => `${JSON.stringify(content, null, 2)}\n`,
};

const createConfiguration = (baseDir: string): IntlayerConfig =>
  ({
    system: {
      baseDir,
      dictionariesDir: join(baseDir, '.intlayer/dictionary'),
      unmergedDictionariesDir: join(baseDir, '.intlayer/unmerged_dictionary'),
    },
    editor: { enabled: false },
    internationalization: {
      locales: ['en', 'fr'] as Locale[],
      defaultLocale: 'en' as Locale,
    },
    log: { mode: 'silent' },
  }) as unknown as IntlayerConfig;

const writeFixture = async (filePath: string, content: unknown) => {
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(content, null, 2)}\n`, 'utf-8');
};

/** Build the same source groups and merged dictionaries passed to afterBuild. */
const buildHookInput = async (
  declarations: Dictionary[],
  configuration: IntlayerConfig
) => {
  const unmergedDictionaries = await writeUnmergedDictionaries(
    declarations,
    configuration,
    'prod'
  );
  const mergedDictionaries = await writeMergedDictionaries(
    unmergedDictionaries,
    configuration
  );
  return {
    dictionaries: { unmergedDictionaries, mergedDictionaries },
    configuration,
  };
};

describe('syncPluginKit', () => {
  let testDir: string;
  let configuration: IntlayerConfig;

  beforeEach(async () => {
    testDir = await mkdtemp(join(tmpdir(), 'sync-plugin-kit-'));
    configuration = createConfiguration(testDir);
  });

  afterEach(async () => {
    await rm(testDir, { recursive: true, force: true });
  });

  describe('createFileAdapter', () => {
    it('lists discovered files and fabricates missing locales in strict mode', async () => {
      await writeFixture(join(testDir, 'messages/en/home.json'), {
        title: 'Hello',
      });

      const adapter = createFileAdapter({
        source: './messages/{{locale}}/{{key}}.json',
        codec: jsonCodec,
        discovery: 'strict',
      });

      const entries = await adapter.list({ configuration });

      expect(entries).toHaveLength(2);
      expect(entries).toContainEqual({
        key: 'home',
        locale: 'en',
        uri: join(testDir, 'messages/en/home.json'),
        filePath: join(testDir, 'messages/en/home.json'),
      });
      // The fr file does not exist yet: strict mode fabricates the entry so a
      // write-back target exists for every declared locale.
      expect(entries).toContainEqual({
        key: 'home',
        locale: 'fr',
        uri: join(testDir, 'messages/fr/home.json'),
        filePath: join(testDir, 'messages/fr/home.json'),
      });
    });

    it('only lists actual files in inclusive mode', async () => {
      await writeFixture(join(testDir, 'messages/en/home.json'), {
        title: 'Hello',
      });

      const adapter = createFileAdapter({
        source: './messages/{{locale}}/{{key}}.json',
        codec: jsonCodec,
        discovery: 'inclusive',
      });

      const entries = await adapter.list({ configuration });

      expect(entries).toHaveLength(1);
      expect(entries[0]).toMatchObject({ key: 'home', locale: 'en' });
    });

    it('skips files whose path does not rebuild identically in strict mode', async () => {
      // Matches the glob for key `**` but its rebuilt canonical path differs
      // (nested directory not produced by the pattern for its extracted key).
      await writeFixture(join(testDir, 'messages/en/home.json'), {
        title: 'Hello',
      });
      await writeFixture(join(testDir, 'messages/en-extra/other.json'), {
        title: 'Foreign',
      });

      const adapter = createFileAdapter({
        source: './messages/{{locale}}/{{key}}.json',
        codec: jsonCodec,
        discovery: 'strict',
      });

      const entries = await adapter.list({ configuration });
      const keys = entries.map((entry) => entry.key);

      expect(keys).not.toContain('other');
    });

    it('reads a missing file as undefined', async () => {
      const adapter = createFileAdapter({
        source: './messages/{{locale}}/{{key}}.json',
        codec: jsonCodec,
      });

      const content = await adapter.read(
        {
          key: 'home',
          locale: 'fr' as Locale,
          uri: join(testDir, 'messages/fr/home.json'),
          filePath: join(testDir, 'messages/fr/home.json'),
        },
        { configuration }
      );

      expect(content).toBeUndefined();
    });

    it('writes against the configuration baseDir, not the process cwd', async () => {
      const adapter = createFileAdapter({
        source: './messages/{{locale}}/{{key}}.json',
        codec: jsonCodec,
      });

      await adapter.write(
        { key: 'home', locale: 'fr' as Locale },
        { title: 'Bonjour' },
        { configuration }
      );

      const written = await readFile(
        join(testDir, 'messages/fr/home.json'),
        'utf-8'
      );

      expect(JSON.parse(written)).toEqual({ title: 'Bonjour' });
    });

    it('hands the codec the locale on read and the current file on write', async () => {
      const filePath = join(testDir, 'messages/fr/home.json');
      await writeFixture(filePath, { title: 'Ancien' });

      const parseContexts: unknown[] = [];
      const serializeContexts: unknown[] = [];
      const recordingCodec: FormatCodec = {
        parse: (raw, context) => {
          parseContexts.push(context);
          return jsonCodec.parse(raw, context);
        },
        serialize: (content, context) => {
          serializeContexts.push(context);
          return jsonCodec.serialize(content, context);
        },
      };
      const adapter = createFileAdapter({
        source: './messages/{{locale}}/{{key}}.json',
        codec: recordingCodec,
      });

      await adapter.read(
        { key: 'home', locale: 'fr' as Locale, uri: filePath, filePath },
        { configuration }
      );
      await adapter.write(
        { key: 'home', locale: 'fr' as Locale },
        { title: 'Nouveau' },
        { configuration }
      );

      expect(parseContexts).toEqual([{ locale: 'fr', defaultLocale: 'en' }]);
      expect(serializeContexts).toEqual([
        {
          locale: 'fr',
          defaultLocale: 'en',
          previous: `${JSON.stringify({ title: 'Ancien' }, null, 2)}\n`,
        },
      ]);
    });

    it('auto-detects splitKeys from the source pattern', async () => {
      const perKeyAdapter = createFileAdapter({
        source: './messages/{{locale}}/{{key}}.json',
        codec: jsonCodec,
      });
      const perLocaleAdapter = createFileAdapter({
        source: './messages/{{locale}}.json',
        codec: jsonCodec,
      });

      await expect(perKeyAdapter.detectSplitKeys?.()).resolves.toBe(false);
      await expect(perLocaleAdapter.detectSplitKeys?.()).resolves.toBe(true);
    });
  });

  describe('createSyncPlugin', () => {
    it('loads one dictionary per discovered entry', async () => {
      await writeFixture(join(testDir, 'messages/en/home.json'), {
        title: 'Hello',
      });
      await writeFixture(join(testDir, 'messages/fr/home.json'), {
        title: 'Bonjour',
      });

      const plugin = createSyncPlugin({
        name: 'sync-json-test',
        adapter: createFileAdapter({
          source: './messages/{{locale}}/{{key}}.json',
          codec: jsonCodec,
        }),
        location: 'test-location',
      });

      const dictionaries = (await plugin.loadDictionaries?.({
        configuration,
      })) as Dictionary[];

      expect(dictionaries).toHaveLength(2);

      const englishDictionary = dictionaries.find(
        (dictionary) => dictionary.locale === 'en'
      );
      const frenchDictionary = dictionaries.find(
        (dictionary) => dictionary.locale === 'fr'
      );

      expect(englishDictionary).toMatchObject({
        key: 'home',
        location: 'test-location',
        fill: 'messages/{{locale}}/{{key}}.json',
        filePath: 'messages/en/home.json',
        content: { title: 'Hello' },
        priority: 0,
      });
      // Only non-default locales are flagged as filled
      expect(englishDictionary?.filled).toBeUndefined();
      expect(frenchDictionary?.filled).toBe(true);
      expect(frenchDictionary?.content).toEqual({ title: 'Bonjour' });
    });

    it('splits per-locale files into one dictionary per top-level key', async () => {
      await writeFixture(join(testDir, 'messages/en.json'), {
        Hero: { title: 'Hello' },
        Nav: { home: 'Home' },
      });

      const plugin = createSyncPlugin({
        name: 'sync-json-test',
        adapter: createFileAdapter({
          source: './messages/{{locale}}.json',
          codec: jsonCodec,
        }),
        location: 'test-location',
      });

      const dictionaries = (await plugin.loadDictionaries?.({
        configuration,
      })) as Dictionary[];

      const englishKeys = dictionaries
        .filter((dictionary) => dictionary.locale === 'en')
        .map((dictionary) => dictionary.key)
        .sort();

      expect(englishKeys).toEqual(['Hero', 'Nav']);
    });

    it.each([
      { splitKeys: true, source: './messages/{{locale}}.json' },
      { splitKeys: false, source: './messages/{{locale}}/{{key}}.json' },
    ] as const)(
      'ignores `$schema` on read and keeps it on write-back (splitKeys: $splitKeys)',
      async ({ splitKeys, source }) => {
        const filePath = join(
          testDir,
          splitKeys ? 'messages/en.json' : 'messages/en/Hero.json'
        );
        const schemaUrl = 'https://intlayer.org/schema.json';
        const fileContent = splitKeys
          ? { $schema: schemaUrl, Hero: { title: 'Hello' } }
          : { $schema: schemaUrl, title: 'Hello' };
        await writeFixture(filePath, fileContent);

        const plugin = createSyncPlugin({
          name: 'sync-json-test',
          adapter: createFileAdapter({ source, codec: jsonCodec }),
          location: 'test-location',
          splitKeys,
        });

        const dictionaries = (await plugin.loadDictionaries?.({
          configuration,
        })) as Dictionary[];
        const englishDictionaries = dictionaries.filter(
          (dictionary) => dictionary.locale === 'en'
        );

        expect(englishDictionaries.map((dictionary) => dictionary.key)).toEqual(
          ['Hero']
        );
        expect(englishDictionaries[0]?.content).toEqual({ title: 'Hello' });

        await plugin.afterBuild?.({
          dictionaries: {
            unmergedDictionaries: {},
            mergedDictionaries: {
              Hero: {
                dictionary: {
                  key: 'Hero',
                  location: 'test-location',
                  content: { title: 'Hello updated' },
                },
              },
            },
          },
          configuration,
        });

        const written = JSON.parse(await readFile(filePath, 'utf-8'));
        expect(Object.keys(written)[0]).toBe('$schema');
        expect(written).toEqual(
          splitKeys
            ? { $schema: schemaUrl, Hero: { title: 'Hello updated' } }
            : { $schema: schemaUrl, title: 'Hello updated' }
        );
      }
    );

    it('does not implement write-back hooks in pull direction', async () => {
      const plugin = createSyncPlugin({
        name: 'load-json-test',
        adapter: createFileAdapter({
          source: './messages/{{locale}}/{{key}}.json',
          codec: jsonCodec,
        }),
        direction: 'pull',
        location: 'test-location',
      });

      expect(plugin.formatOutput).toBeUndefined();
      expect(plugin.afterBuild).toBeUndefined();
    });

    it('applies the locale override to every generated dictionary', async () => {
      await writeFixture(join(testDir, 'messages/en/home.json'), {
        title: 'Hello',
      });

      const plugin = createSyncPlugin({
        name: 'load-json-test',
        adapter: createFileAdapter({
          source: './messages/{{locale}}/{{key}}.json',
          codec: jsonCodec,
          discovery: 'inclusive',
        }),
        direction: 'pull',
        location: 'test-location',
        localeOverride: 'fr' as Locale,
      });

      const dictionaries = (await plugin.loadDictionaries?.({
        configuration,
      })) as Dictionary[];

      expect(dictionaries[0]?.locale).toBe('fr');
    });

    it('writes back only the dictionaries owned by the plugin instance', async () => {
      const plugin = createSyncPlugin({
        name: 'sync-json-test',
        adapter: createFileAdapter({
          source: './messages/{{locale}}/{{key}}.json',
          codec: jsonCodec,
        }),
        location: 'test-location',
        splitKeys: false,
      });

      await plugin.afterBuild?.({
        dictionaries: {
          unmergedDictionaries: {},
          mergedDictionaries: {
            home: {
              dictionary: {
                key: 'home',
                location: 'test-location',
                content: { title: 'Hello' },
              },
            },
            foreign: {
              dictionary: {
                key: 'foreign',
                location: 'another-plugin',
                content: { title: 'Not mine' },
              },
            },
          },
        },
        configuration,
      });

      const ownedFile = await readFile(
        join(testDir, 'messages/en/home.json'),
        'utf-8'
      );
      expect(JSON.parse(ownedFile)).toEqual({ title: 'Hello' });

      await expect(
        readFile(join(testDir, 'messages/en/foreign.json'), 'utf-8')
      ).rejects.toThrow();
    });

    it.each([
      { locales: ['en', 'fr'], extraDeclaration: false },
      { locales: ['en'], extraDeclaration: true },
      { locales: ['en', 'fr'], extraDeclaration: true },
    ] as const)(
      'writes merged JSON for $locales (extra declaration: $extraDeclaration)',
      async ({ locales, extraDeclaration }) => {
        configuration.internationalization.locales = [...locales];
        const titles = { en: 'Dashboard', fr: 'Tableau de bord' };
        const features = { en: 'Offline sync', fr: 'Synchro hors ligne' };
        const plugin = createSyncPlugin({
          name: 'sync-json',
          location: 'test-location',
          adapter: createFileAdapter({
            source: './messages/{{locale}}/{{key}}.json',
            codec: jsonCodec,
          }),
        });

        for (const locale of locales) {
          const directory = join(testDir, 'messages', locale);
          await mkdir(directory, { recursive: true });
          await writeFile(
            join(directory, 'app.json'),
            JSON.stringify({ title: titles[locale] })
          );
        }

        const declarations = (await plugin.loadDictionaries!({
          configuration,
        })) as Dictionary[];
        if (extraDeclaration) {
          declarations.push({
            key: 'app',
            location: 'local',
            content: { newFeature: t(features) },
          });
        }
        declarations.push({
          key: 'unrelated',
          location: 'local',
          content: 'Other',
        });
        await plugin.afterBuild!(
          await buildHookInput(declarations, configuration)
        );

        for (const locale of locales) {
          const directory = join(testDir, 'messages', locale);
          const written = await readFile(join(directory, 'app.json'), 'utf8');
          expect(written.endsWith('\n')).toBe(true);
          expect(JSON.parse(written)).toEqual({
            title: titles[locale],
            ...(extraDeclaration && { newFeature: features[locale] }),
          });
          await expect(
            readFile(join(directory, 'unrelated.json'))
          ).rejects.toMatchObject({ code: 'ENOENT' });
        }
      }
    );

    it.each([true, 'key-prefix'] as const)(
      'preserves sibling namespaces on a partial build (splitKeys: %s)',
      async (splitKeys) => {
        const source = './messages/{{locale}}.json';
        const plugin = createSyncPlugin({
          name: 'sync-json',
          location: 'test-location',
          splitKeys,
          adapter: createFileAdapter({ source, codec: jsonCodec }),
        });
        const titles = { en: 'Dashboard', fr: 'Tableau de bord' };
        for (const locale of ['en', 'fr'] as const) {
          await writeFixture(
            join(testDir, 'messages', `${locale}.json`),
            splitKeys === true
              ? { app: { title: titles[locale] }, nav: { home: locale } }
              : { 'app.title': titles[locale], 'nav.home': locale }
          );
        }
        const declarations = (await plugin.loadDictionaries!({
          configuration,
        })) as Dictionary[];
        const appSources = declarations.filter(({ key }) => key === 'app');
        appSources.push({
          key: 'app',
          location: 'local',
          content: { newFeature: 'Sync' },
        });
        await plugin.afterBuild!(
          await buildHookInput(appSources, configuration)
        );

        for (const locale of ['en', 'fr'] as const) {
          const written = await readFile(
            join(testDir, 'messages', `${locale}.json`),
            'utf8'
          );
          expect(JSON.parse(written)).toEqual(
            splitKeys === true
              ? {
                  app: { title: titles[locale], newFeature: 'Sync' },
                  nav: { home: locale },
                }
              : {
                  'app.title': titles[locale],
                  'app.newFeature': 'Sync',
                  'nav.home': locale,
                }
          );
        }
      }
    );

    it('re-assembles namespaces into one file per locale in split mode', async () => {
      const plugin = createSyncPlugin({
        name: 'sync-json-test',
        adapter: createFileAdapter({
          source: './messages/{{locale}}.json',
          codec: jsonCodec,
        }),
        location: 'test-location',
      });

      await plugin.afterBuild?.({
        dictionaries: {
          unmergedDictionaries: {},
          mergedDictionaries: {
            Hero: {
              dictionary: {
                key: 'Hero',
                location: 'test-location',
                content: { title: 'Hello' },
              },
            },
            Nav: {
              dictionary: {
                key: 'Nav',
                location: 'test-location',
                content: { home: 'Home' },
              },
            },
          },
        },
        configuration,
      });

      const written = await readFile(
        join(testDir, 'messages/en.json'),
        'utf-8'
      );

      expect(JSON.parse(written)).toEqual({
        Hero: { title: 'Hello' },
        Nav: { home: 'Home' },
      });
    });

    it('splits a flat dotted catalog by key prefix', async () => {
      await writeFixture(join(testDir, 'locales/en/messages.json'), {
        'footer.github': 'GitHub',
        'footer.contact': 'Contact',
        'hero.title': 'Welcome',
        mockBanner: 'Mock data',
      });

      const plugin = createSyncPlugin({
        name: 'load-json-test',
        adapter: createFileAdapter({
          source: './locales/{{locale}}/{{key}}.json',
          codec: jsonCodec,
          discovery: 'inclusive',
        }),
        direction: 'pull',
        location: 'test-location',
        splitKeys: 'key-prefix',
      });

      const dictionaries = (await plugin.loadDictionaries?.({
        configuration,
      })) as Dictionary[];

      const byKey = Object.fromEntries(
        dictionaries
          .filter((dictionary) => dictionary.locale === 'en')
          .map((dictionary) => [dictionary.key, dictionary.content])
      );

      expect(byKey).toEqual({
        footer: { github: 'GitHub', contact: 'Contact' },
        hero: { title: 'Welcome' },
        // A dot-less id names a dictionary whose content *is* the message.
        mockBanner: 'Mock data',
      });
    });

    it('restores flat dotted ids when writing back a key-prefix split', async () => {
      const plugin = createSyncPlugin({
        name: 'sync-json-test',
        adapter: createFileAdapter({
          source: './locales/{{locale}}/messages.json',
          codec: jsonCodec,
        }),
        location: 'test-location',
        splitKeys: 'key-prefix',
      });

      await plugin.afterBuild?.({
        dictionaries: {
          unmergedDictionaries: {},
          mergedDictionaries: {
            footer: {
              dictionary: {
                key: 'footer',
                location: 'test-location',
                content: { github: 'GitHub', contact: 'Contact' },
              },
            },
            hero: {
              dictionary: {
                key: 'hero',
                location: 'test-location',
                content: { title: 'Welcome' },
              },
            },
          },
        },
        configuration,
      });

      const written = await readFile(
        join(testDir, 'locales/en/messages.json'),
        'utf-8'
      );

      // The source file keeps the flat shape lingui expects — not a nested
      // object per prefix, which is what `splitKeys: true` would write.
      expect(JSON.parse(written)).toEqual({
        'footer.github': 'GitHub',
        'footer.contact': 'Contact',
        'hero.title': 'Welcome',
      });
    });

    it('round-trips a flat catalog through split and write-back', async () => {
      const catalog = {
        'footer.github': 'GitHub',
        'hero.title': 'Welcome',
        mockBanner: 'Mock data',
      };
      await writeFixture(join(testDir, 'locales/en/messages.json'), catalog);

      const adapterOptions = {
        source: './locales/{{locale}}/messages.json',
        codec: jsonCodec,
        discovery: 'inclusive' as const,
      };

      const reader = createSyncPlugin({
        name: 'sync-json-test',
        adapter: createFileAdapter(adapterOptions),
        location: 'test-location',
        splitKeys: 'key-prefix',
      });

      const dictionaries = (await reader.loadDictionaries?.({
        configuration,
      })) as Dictionary[];

      const mergedDictionaries = Object.fromEntries(
        dictionaries
          .filter((dictionary) => dictionary.locale === 'en')
          .map((dictionary) => [
            dictionary.key,
            { dictionary: { ...dictionary, location: 'test-location' } },
          ])
      );

      await reader.afterBuild?.({
        dictionaries: { unmergedDictionaries: {}, mergedDictionaries },
        configuration,
      } as Parameters<NonNullable<typeof reader.afterBuild>>[0]);

      const written = await readFile(
        join(testDir, 'locales/en/messages.json'),
        'utf-8'
      );

      expect(JSON.parse(written)).toEqual(catalog);
    });

    it('skips empty content instead of erasing the target file', async () => {
      const targetPath = join(testDir, 'messages/en/home.json');
      await writeFixture(targetPath, { title: 'Keep me' });

      const plugin = createSyncPlugin({
        name: 'sync-json-test',
        adapter: createFileAdapter({
          source: './messages/{{locale}}/{{key}}.json',
          codec: jsonCodec,
        }),
        location: 'test-location',
        splitKeys: false,
      });

      await plugin.afterBuild?.({
        dictionaries: {
          unmergedDictionaries: {},
          mergedDictionaries: {
            home: {
              dictionary: {
                key: 'home',
                location: 'test-location',
                content: {},
              },
            },
          },
        },
        configuration,
      });

      const preserved = await readFile(targetPath, 'utf-8');
      expect(JSON.parse(preserved)).toEqual({ title: 'Keep me' });
    });

    it('only reformats content declarations targeting its canonical path', async () => {
      const plugin = createSyncPlugin({
        name: 'sync-json-test',
        adapter: createFileAdapter({
          source: './messages/{{locale}}/{{key}}.json',
          codec: jsonCodec,
        }),
        location: 'test-location',
        splitKeys: false,
      });

      const ownedDictionary = {
        key: 'home',
        locale: 'en' as Locale,
        filePath: 'messages/en/home.json',
        content: { title: 'Hello' },
      };

      const foreignDictionary = {
        ...ownedDictionary,
        filePath: 'other/en/home.json',
      };

      // Owned: the hook unwraps the dictionary into its raw content
      await expect(
        plugin.formatOutput?.({ dictionary: ownedDictionary, configuration })
      ).resolves.toEqual({ title: 'Hello' });

      // Foreign: the dictionary is returned untouched
      await expect(
        plugin.formatOutput?.({ dictionary: foreignDictionary, configuration })
      ).resolves.toBe(foreignDictionary);
    });
  });
});
