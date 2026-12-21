import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { COMPILER_CACHE_DIR } from '@intlayer/config/defaultValues';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ContentRule } from '@intlayer/types/contentRule';
import { SourceMap } from 'magic-string';
import {
  type CompilerCacheInput,
  getCompilerCacheFilePath,
  isCompilerCacheEnabled,
  readCompilerCache,
  writeCompilerCache,
} from './compilerCache';

const temporaryDirectory = join(process.cwd(), 'tmp_test_compiler_cache');
const unmergedDictionariesDirectory = join(
  temporaryDirectory,
  '.intlayer/unmerged_dictionary'
);
const cacheDirectory = join(temporaryDirectory, '.intlayer/cache');
const componentFilePath = join(temporaryDirectory, 'src/Home.tsx');
const contentFilePath = join(temporaryDirectory, 'src/home.content.json');

const createConfiguration = (
  compiler: Partial<IntlayerConfig['compiler']> = {},
  content: IntlayerConfig['content'] = {
    rules: [],
    exclude: [],
    codeDirectories: [],
  }
): IntlayerConfig =>
  ({
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    content,
    compiler: { enabled: true, saveComponents: false, ...compiler },
    system: {
      baseDir: temporaryDirectory,
      cacheDir: cacheDirectory,
      unmergedDictionariesDir: unmergedDictionariesDirectory,
    },
  }) as IntlayerConfig;

const createInput = (
  overrides: Partial<CompilerCacheInput> = {}
): CompilerCacheInput => ({
  filePath: componentFilePath,
  code: 'export const Home = () => <h1>Hello</h1>;',
  packageName: 'react-intlayer',
  configuration: createConfiguration(),
  ...overrides,
});

const extraction = {
  transformedCode: 'export const Home = () => <h1>{content.hello}</h1>;',
  extractedContentMap: { home: { hello: 'Hello' } },
};

/** Stores the unmerged declarations of `home`, as the dictionary build does. */
const storeHomeDictionary = (content: Record<string, string>): void => {
  writeFileSync(contentFilePath, '{}');
  writeFileSync(
    join(unmergedDictionariesDirectory, 'home.json'),
    JSON.stringify([
      {
        key: 'home',
        filePath: 'src/home.content.json',
        componentFilePath: 'src/Home.tsx',
        content,
      },
    ])
  );
};

describe('compilerCache', () => {
  beforeEach(() => {
    mkdirSync(join(temporaryDirectory, 'src'), { recursive: true });
    mkdirSync(unmergedDictionariesDirectory, { recursive: true });
  });

  afterEach(() => {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  });

  it('is enabled unless compiler.cache is false', () => {
    expect(isCompilerCacheEnabled(createConfiguration())).toBe(true);
    expect(isCompilerCacheEnabled(createConfiguration({ cache: true }))).toBe(
      true
    );
    expect(isCompilerCacheEnabled(createConfiguration({ cache: false }))).toBe(
      false
    );
  });

  it('stores the cache under .intlayer/cache/compiler', () => {
    expect(
      getCompilerCacheFilePath(componentFilePath, createConfiguration())
    ).toContain(join(cacheDirectory, COMPILER_CACHE_DIR));
  });

  it('reuses the extraction of an unchanged source', () => {
    storeHomeDictionary({ hello: 'Hello' });
    writeCompilerCache(createInput(), extraction);

    const cachedExtraction = readCompilerCache(createInput());

    expect(cachedExtraction?.transformedCode).toBe(extraction.transformedCode);
    expect(cachedExtraction?.extractedContentMap).toEqual(
      extraction.extractedContentMap
    );
  });

  it('misses when the source changes', () => {
    storeHomeDictionary({ hello: 'Hello' });
    writeCompilerCache(createInput(), extraction);

    expect(
      readCompilerCache(
        createInput({ code: 'export const Home = () => <h1>Hi</h1>;' })
      )
    ).toBeUndefined();
  });

  it('misses when the compiler configuration changes', () => {
    storeHomeDictionary({ hello: 'Hello' });
    writeCompilerCache(createInput(), extraction);

    expect(
      readCompilerCache(
        createInput({
          configuration: createConfiguration({
            extractAttributes: ['heading'],
          }),
        })
      )
    ).toBeUndefined();
  });

  it('only depends on the content rule of the component', () => {
    storeHomeDictionary({ hello: 'Hello' });

    const readWith = (rules: ContentRule[]) =>
      readCompilerCache(
        createInput({
          configuration: createConfiguration(
            {},
            { rules, exclude: [], codeDirectories: [] }
          ),
        })
      );
    const appliedRule: ContentRule = {
      code: 'src/**',
      key: ({ key }) => `app-${key}`,
    };

    writeCompilerCache(
      createInput({
        configuration: createConfiguration(
          {},
          { rules: [appliedRule], exclude: [], codeDirectories: [] }
        ),
      }),
      extraction
    );

    expect(
      readWith([appliedRule, { code: 'other/**', format: 'i18next' }])
    ).toBeDefined();
    expect(
      readWith([{ ...appliedRule, key: ({ key }) => `shop-${key}` }])
    ).toBeUndefined();
    expect(readWith([{ ...appliedRule, format: 'next-intl' }])).toBeUndefined();
  });

  it('misses when another declaration joins the key', () => {
    storeHomeDictionary({ hello: 'Hello' });
    writeCompilerCache(createInput(), extraction);

    writeFileSync(
      join(unmergedDictionariesDirectory, 'home.json'),
      JSON.stringify([
        {
          key: 'home',
          filePath: 'src/home.content.json',
          componentFilePath: 'src/Home.tsx',
          content: { hello: 'Hello' },
        },
        { key: 'home', location: 'remote', content: { title: 'Title' } },
      ])
    );

    expect(readCompilerCache(createInput())).toBeUndefined();
  });

  it('misses when the content file is edited', () => {
    storeHomeDictionary({ hello: 'Hello' });
    writeCompilerCache(createInput(), extraction);

    writeFileSync(contentFilePath, '{ "edited": true }');

    expect(readCompilerCache(createInput())).toBeUndefined();
  });

  it('ignores how the stored content is serialized', () => {
    storeHomeDictionary({ hello: 'Hello' });
    writeCompilerCache(createInput(), extraction);

    // A full rebuild stores the same dictionary with extra metadata nodes
    writeFileSync(
      join(unmergedDictionariesDirectory, 'home.json'),
      JSON.stringify([
        {
          key: 'home',
          filePath: 'src/home.content.json',
          componentFilePath: 'src/Home.tsx',
          content: { hello: { nodeType: 'translation', metadata: {} } },
        },
      ])
    );

    expect(readCompilerCache(createInput())).toBeDefined();
  });

  it('ignores the order of the stored declarations', () => {
    const declarations = [
      { key: 'home', filePath: 'src/home.content.json', content: {} },
      { key: 'home', filePath: 'src/home.extra.content.json', content: {} },
    ];
    writeFileSync(contentFilePath, '{}');
    writeFileSync(
      join(temporaryDirectory, 'src/home.extra.content.json'),
      '{}'
    );
    writeFileSync(
      join(unmergedDictionariesDirectory, 'home.json'),
      JSON.stringify(declarations)
    );
    writeCompilerCache(createInput(), extraction);

    writeFileSync(
      join(unmergedDictionariesDirectory, 'home.json'),
      JSON.stringify(declarations.toReversed())
    );

    expect(readCompilerCache(createInput())).toBeDefined();
  });

  it('misses when the content file is deleted', () => {
    storeHomeDictionary({ hello: 'Hello' });
    writeCompilerCache(createInput(), extraction);

    rmSync(contentFilePath);

    expect(readCompilerCache(createInput())).toBeUndefined();
  });

  it('does not store an extraction whose dictionary is not on disk yet', () => {
    writeCompilerCache(createInput(), extraction);

    expect(existsSync(join(cacheDirectory, COMPILER_CACHE_DIR))).toBe(false);
  });

  it('caches a file with nothing to extract', () => {
    writeCompilerCache(createInput(), {
      transformedCode: null,
      extractedContentMap: {},
    });

    expect(readCompilerCache(createInput())).toMatchObject({
      transformedCode: null,
      extractedContentMap: {},
    });
  });

  it('restores the source map with its methods', () => {
    storeHomeDictionary({ hello: 'Hello' });
    const sourceMap = new SourceMap({
      file: 'Home.tsx',
      sources: ['Home.tsx'],
      names: [],
      mappings: 'AAAA',
    });

    writeCompilerCache(createInput(), {
      ...extraction,
      createSourceMap: () => sourceMap,
    });

    const restoredSourceMap =
      readCompilerCache(createInput())?.createSourceMap();

    expect(restoredSourceMap?.mappings).toBe('AAAA');
    expect(restoredSourceMap?.toString()).toBe(sourceMap.toString());
  });

  it('keeps one cache file per source, with an entry per variant', () => {
    storeHomeDictionary({ hello: 'Hello' });
    const splitInput = createInput({ code: 'export const loader = 1;' });

    writeCompilerCache(createInput(), extraction);
    writeCompilerCache(splitInput, extraction);

    expect(readdirSync(join(cacheDirectory, COMPILER_CACHE_DIR))).toHaveLength(
      1
    );
    expect(readCompilerCache(createInput())).toBeDefined();
    expect(readCompilerCache(splitInput)).toBeDefined();
  });
});
