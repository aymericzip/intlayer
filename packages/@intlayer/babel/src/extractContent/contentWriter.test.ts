import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';

const {
  buildDictionaryMock,
  getUnmergedDictionariesMock,
  loadContentDeclarationMock,
  writeContentDeclarationMock,
} = vi.hoisted(() => ({
  buildDictionaryMock: vi.fn(),
  getUnmergedDictionariesMock: vi.fn(),
  loadContentDeclarationMock: vi.fn(),
  writeContentDeclarationMock: vi.fn(),
}));

vi.mock('@intlayer/entry/unmerged', () => ({
  getUnmergedDictionaries: getUnmergedDictionariesMock,
}));

vi.mock('@intlayer/engine/build', async () => ({
  ...(await vi.importActual<typeof import('@intlayer/engine/build')>(
    '@intlayer/engine/build'
  )),
  buildDictionary: buildDictionaryMock,
  ensureIntlayerBundle: vi.fn(async () => '/bundle.cjs'),
  formatLocalDictionaries: (dictionariesRecord: Record<string, Dictionary>) =>
    Object.entries(dictionariesRecord).map(([relativePath, dictionary]) => ({
      ...dictionary,
      location: dictionary.location ?? 'local',
      localId: `${dictionary.key}::local::${relativePath}`,
      filePath: relativePath,
    })),
  loadContentDeclaration: loadContentDeclarationMock,
  writeContentDeclaration: writeContentDeclarationMock,
}));

const {
  mergeWithExistingMultilingualDictionary,
  mergeWithExistingPerLocaleDictionary,
  writeContentHelper,
  writeExtractedContent,
} = await import('./contentWriter');

const baseDir = join(tmpdir(), `intlayer-content-writer-${process.pid}`);
const dictionariesDir = join(baseDir, '.intlayer', 'dictionary');
const componentPath = join(baseDir, 'src', 'Home.tsx');

const configuration = {
  internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
  content: { fileExtensions: ['.content.json'] },
  compiler: {
    output: ({ fileName }: { fileName: string }) =>
      `./${fileName}.content.json`,
  },
  system: {
    baseDir,
    dictionariesDir,
    unmergedDictionariesDir: join(baseDir, '.intlayer', 'unmerged_dictionary'),
  },
} as unknown as IntlayerConfig;

/**
 * Runs a first extraction against an empty project and stores its result as
 * the declaration on disk, like a previous build would have.
 */
const persistFirstExtraction = async (
  extractedContent: Record<string, string>,
  { withBuiltDictionary = true }: { withBuiltDictionary?: boolean } = {}
): Promise<Dictionary> => {
  const { absolutePath, dictionaryToBuild } = await writeExtractedContent(
    extractedContent,
    'home',
    componentPath,
    configuration
  );

  writeFileSync(absolutePath, '{}');
  loadContentDeclarationMock.mockResolvedValue(dictionaryToBuild);

  if (withBuiltDictionary) {
    writeFileSync(join(dictionariesDir, 'home.json'), '{}');
  }

  writeContentDeclarationMock.mockClear();

  return dictionaryToBuild as Dictionary;
};

describe('writeExtractedContent', () => {
  beforeEach(() => {
    mkdirSync(join(baseDir, 'src'), { recursive: true });
    mkdirSync(dictionariesDir, { recursive: true });
    writeFileSync(componentPath, 'export const Home = () => null;');

    getUnmergedDictionariesMock.mockReturnValue({});
    loadContentDeclarationMock.mockResolvedValue(undefined);
    buildDictionaryMock.mockResolvedValue(undefined);
    writeContentDeclarationMock.mockImplementation(
      async (dictionary: Dictionary) => ({
        status: 'created',
        path: join(baseDir, dictionary.filePath ?? ''),
      })
    );
  });

  afterEach(() => {
    rmSync(baseDir, { recursive: true, force: true });
  });

  it('skips the write when the declaration and its build are up to date', async () => {
    await persistFirstExtraction({ title: 'Hello', count: 'Has {{count}}' });

    const { dictionaryToBuild } = await writeExtractedContent(
      { title: 'Hello', count: 'Has {{count}}' },
      'home',
      componentPath,
      configuration
    );

    expect(dictionaryToBuild).toBeNull();
    expect(writeContentDeclarationMock).not.toHaveBeenCalled();
  });

  it('rebuilds an up-to-date declaration whose build output is missing', async () => {
    await persistFirstExtraction(
      { title: 'Hello' },
      { withBuiltDictionary: false }
    );

    const { dictionaryToBuild } = await writeExtractedContent(
      { title: 'Hello' },
      'home',
      componentPath,
      configuration
    );

    expect(dictionaryToBuild?.key).toBe('home');
    expect(writeContentDeclarationMock).toHaveBeenCalledTimes(1);
  });

  it('writes a changed text and forwards the bulk options', async () => {
    await persistFirstExtraction({ title: 'Hello' });
    const unmergedDictionaries = { home: [] };

    const { dictionaryToBuild } = await writeExtractedContent(
      { title: 'Hello world' },
      'home',
      componentPath,
      configuration,
      { skipFormat: true, unmergedDictionaries }
    );

    expect(dictionaryToBuild?.content).toEqual({
      title: { nodeType: 'translation', translation: { en: 'Hello world' } },
    });
    expect(writeContentDeclarationMock).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'home' }),
      configuration,
      expect.objectContaining({ skipFormat: true, unmergedDictionaries })
    );
    // The provided dictionaries replace the full read from disk
    expect(getUnmergedDictionariesMock).toHaveBeenCalledTimes(1);
  });

  it('identifies the built dictionary by its file, like the loader does', async () => {
    const { dictionaryToBuild } = await writeExtractedContent(
      { title: 'Hello' },
      'home',
      componentPath,
      configuration
    );

    // Without it, a rebuild appends a copy next to the stored entry
    expect(dictionaryToBuild?.localId).toBe(
      'home::local::src/home.content.json'
    );
    expect(dictionaryToBuild?.filePath).toBe('src/home.content.json');
  });
});

describe('writeExtractedContent with a per-locale output', () => {
  const perLocaleConfiguration = {
    ...configuration,
    compiler: {
      output: ({ fileName, locale }: { fileName: string; locale: string }) =>
        `/locales/${locale}/${fileName}.content.json`,
    },
  } as unknown as IntlayerConfig;

  const englishPath = join(baseDir, 'locales', 'en', 'home.content.json');
  const frenchPath = join(baseDir, 'locales', 'fr', 'home.content.json');

  const declarationsByPath: Record<string, Dictionary> = {
    [englishPath]: {
      key: 'home',
      locale: 'en',
      componentFilePath: 'src/Home.tsx',
      content: { title: 'Hello' },
    },
    [frenchPath]: {
      key: 'home',
      locale: 'fr',
      componentFilePath: 'src/Home.tsx',
      content: { title: 'Bonjour' },
    },
  };

  beforeEach(() => {
    mkdirSync(join(baseDir, 'src'), { recursive: true });
    mkdirSync(dictionariesDir, { recursive: true });
    writeFileSync(componentPath, 'export const Home = () => null;');

    for (const path of [englishPath, frenchPath]) {
      mkdirSync(join(path, '..'), { recursive: true });
      writeFileSync(path, '{}');
    }

    getUnmergedDictionariesMock.mockReturnValue({});
    loadContentDeclarationMock.mockImplementation(
      async (path: string) => declarationsByPath[path]
    );
    writeContentDeclarationMock.mockClear();
    writeContentDeclarationMock.mockImplementation(
      async (dictionary: Dictionary) => ({
        status: 'updated',
        path: join(baseDir, dictionary.filePath ?? ''),
      })
    );
  });

  afterEach(() => {
    loadContentDeclarationMock.mockReset();
    rmSync(baseDir, { recursive: true, force: true });
  });

  it('moves the other locales to the new key of the component', async () => {
    const { dictionaryToBuild, movedDictionaries } =
      await writeExtractedContent(
        { title: 'Hello' },
        'home1',
        componentPath,
        perLocaleConfiguration
      );

    expect(dictionaryToBuild?.key).toBe('home1');
    expect(movedDictionaries).toEqual([
      expect.objectContaining({
        key: 'home1',
        locale: 'fr',
        localId: 'home1::local::locales/fr/home.content.json',
        content: { title: 'Bonjour' },
      }),
    ]);
    expect(writeContentDeclarationMock).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'home1',
        filePath: 'locales/fr/home.content.json',
      }),
      perLocaleConfiguration,
      expect.objectContaining({ localeList: ['fr'] })
    );
  });

  it('leaves a locale file extracted from another component', async () => {
    declarationsByPath[frenchPath] = {
      ...declarationsByPath[frenchPath]!,
      componentFilePath: 'src/ui/home.tsx',
    };

    const { movedDictionaries } = await writeExtractedContent(
      { title: 'Hello' },
      'home1',
      componentPath,
      perLocaleConfiguration
    );

    expect(movedDictionaries).toEqual([]);
  });
});

describe('writeExtractedContent in a message format', () => {
  const englishPath = join(baseDir, 'locales', 'en', 'home.json');
  const messageConfiguration = (overrides: object = {}) =>
    ({
      ...configuration,
      dictionary: { format: 'i18next' },
      compiler: {
        output: '/locales/{{locale}}/{{fileName}}.json',
        ...overrides,
      },
    }) as unknown as IntlayerConfig;

  beforeEach(() => {
    mkdirSync(join(baseDir, 'src'), { recursive: true });
    mkdirSync(dictionariesDir, { recursive: true });
    writeFileSync(componentPath, 'export const Home = () => null;');
    getUnmergedDictionariesMock.mockReturnValue({});
    writeContentDeclarationMock.mockClear();
    writeContentDeclarationMock.mockImplementation(
      async (dictionary: Dictionary) => ({
        status: 'created',
        path: join(baseDir, dictionary.filePath ?? ''),
      })
    );
  });

  afterEach(() => {
    loadContentDeclarationMock.mockReset();
    rmSync(baseDir, { recursive: true, force: true });
  });

  it('writes plain i18next strings and builds the intlayer form', async () => {
    loadContentDeclarationMock.mockResolvedValue(null);

    const { dictionaryToBuild } = await writeExtractedContent(
      { title: 'Hello', greeting: 'Hi {{name}}' },
      'home',
      componentPath,
      messageConfiguration()
    );

    expect(writeContentDeclarationMock.mock.calls[0]?.[0]).toMatchObject({
      format: 'i18next',
      content: { title: 'Hello', greeting: 'Hi {{name}}' },
    });
    expect(dictionaryToBuild).toMatchObject({
      format: 'intlayer',
      content: {
        title: 'Hello',
        greeting: { nodeType: 'insertion', insertion: 'Hi {{name}}' },
      },
    });
  });

  it('keeps the translations a file already holds', async () => {
    mkdirSync(join(englishPath, '..'), { recursive: true });
    writeFileSync(englishPath, '{}');
    // No metadata: the file is the content, in the format of the project
    loadContentDeclarationMock.mockResolvedValue({
      title: 'Hello',
      greeting: 'Hi {{name}}',
    });

    const { dictionaryToBuild } = await writeExtractedContent(
      { farewell: 'Bye' },
      'home',
      componentPath,
      messageConfiguration({ noMetadata: true }),
      { prune: false }
    );

    expect(writeContentDeclarationMock.mock.calls[0]?.[0]).toMatchObject({
      content: { title: 'Hello', greeting: 'Hi {{name}}', farewell: 'Bye' },
    });
    // Nothing leaks next to `content`
    expect(dictionaryToBuild).not.toHaveProperty('title');
    expect(dictionaryToBuild?.key).toBe('home');
  });
});

describe('writeContentHelper', () => {
  beforeEach(() => {
    mkdirSync(join(baseDir, 'src'), { recursive: true });
    mkdirSync(dictionariesDir, { recursive: true });
    writeFileSync(componentPath, 'export const Home = () => null;');

    getUnmergedDictionariesMock.mockReturnValue({});
    loadContentDeclarationMock.mockResolvedValue(undefined);
    buildDictionaryMock.mockResolvedValue(undefined);
    writeContentDeclarationMock.mockImplementation(
      async (dictionary: Dictionary) => ({
        status: 'created',
        path: join(baseDir, dictionary.filePath ?? ''),
      })
    );
  });

  afterEach(() => {
    rmSync(baseDir, { recursive: true, force: true });
  });

  it('builds a written dictionary', async () => {
    await writeContentHelper(
      { title: 'Hello' },
      'home',
      componentPath,
      configuration
    );

    expect(buildDictionaryMock).toHaveBeenCalledWith(
      [expect.objectContaining({ key: 'home' })],
      configuration
    );
  });

  it('does not build an up-to-date dictionary', async () => {
    await persistFirstExtraction({ title: 'Hello' });
    buildDictionaryMock.mockClear();

    await writeContentHelper(
      { title: 'Hello' },
      'home',
      componentPath,
      configuration
    );

    expect(buildDictionaryMock).not.toHaveBeenCalled();
  });
});

describe('re-extracting an insertion', () => {
  const insertionNode = {
    nodeType: 'insertion',
    insertion: {
      nodeType: 'translation',
      translation: { en: 'Has {{count}}', fr: 'A {{count}}' },
    },
    fields: ['count'],
  };

  it('keeps the multilingual insertion node and its translations', () => {
    const mergedContent = mergeWithExistingMultilingualDictionary(
      { count: 'Has {{count}}' },
      { key: 'home', content: { count: insertionNode } } as Dictionary,
      'en'
    );

    expect(mergedContent).toEqual({ count: insertionNode });
  });

  it('turns an insertion without variables left into a translation', () => {
    const mergedContent = mergeWithExistingMultilingualDictionary(
      { count: 'Has many' },
      { key: 'home', content: { count: insertionNode } } as Dictionary,
      'en'
    );

    expect(mergedContent).toEqual({
      count: {
        nodeType: 'translation',
        translation: { en: 'Has many', fr: 'A {{count}}' },
      },
    });
  });

  it('keeps the per-locale insertion node', () => {
    const perLocaleNode = {
      nodeType: 'insertion',
      insertion: 'Has {{count}}',
      fields: ['count'],
    };

    const mergedContent = mergeWithExistingPerLocaleDictionary(
      { count: 'Has {{count}}' },
      { key: 'home', content: { count: perLocaleNode } } as Dictionary
    );

    expect(mergedContent).toEqual({ count: perLocaleNode });
  });
});
