import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';

vi.mock('@intlayer/config/logger', async () => {
  const actual = await vi.importActual('@intlayer/config/logger');
  return {
    ...actual,
    getAppLogger: () => vi.fn(),
  };
});

vi.mock('@intlayer/dictionaries-entry/unmerged', () => ({
  getUnmergedDictionaries: vi.fn().mockReturnValue({}),
}));

import { extractContent, extractContentSync } from './extractContent';

const temporaryDirectory = join(process.cwd(), 'tmp_test_extract_cache');
const unmergedDictionariesDirectory = join(
  temporaryDirectory,
  '.intlayer/unmerged_dictionary'
);
const componentFilePath = join(temporaryDirectory, 'Home.tsx');
const componentCode = `export const Home = () => <h1>Hello world</h1>;`;

const configuration = {
  internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
  content: { fileExtensions: ['.content.ts', '.content.json'] },
  compiler: {
    enabled: true,
    saveComponents: false,
    noMetadata: false,
    dictionaryKeyPrefix: '',
  },
  build: { importMode: 'static' },
  editor: { enabled: false },
  system: {
    baseDir: temporaryDirectory,
    cacheDir: join(temporaryDirectory, '.intlayer/cache'),
    unmergedDictionariesDir: unmergedDictionariesDirectory,
  },
} as unknown as IntlayerConfig;

/** Persists an extracted dictionary the way the bundler integrations do. */
const persistDictionary = ({
  key,
  content,
}: {
  key: string;
  content: Record<string, string>;
}): void => {
  writeFileSync(join(temporaryDirectory, `${key}.content.json`), '{}');
  writeFileSync(
    join(unmergedDictionariesDirectory, `${key}.json`),
    JSON.stringify([
      {
        key,
        filePath: `${key}.content.json`,
        componentFilePath: 'Home.tsx',
        content,
      },
    ])
  );
};

describe('extractContent with compiler cache', () => {
  beforeEach(() => {
    mkdirSync(unmergedDictionariesDirectory, { recursive: true });
  });

  afterEach(() => {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  });

  it('reuses the extraction of an unchanged component without extracting again', async () => {
    const onExtract = vi.fn(persistDictionary);
    const options = {
      configuration,
      code: componentCode,
      declarationOnly: true,
      cache: true,
      onExtract,
    };

    const firstResult = await extractContent(
      componentFilePath,
      'react-intlayer',
      options
    );
    const secondResult = await extractContent(
      componentFilePath,
      'react-intlayer',
      options
    );

    expect(firstResult?.transformedCode).toContain('useIntlayer');
    expect(onExtract).toHaveBeenCalledTimes(1);
    expect(secondResult?.transformedCode).toBe(firstResult?.transformedCode);
    expect(secondResult?.extractedContentMap).toEqual(
      firstResult?.extractedContentMap
    );
    expect(secondResult?.createSourceMap?.()?.mappings).toBe(
      firstResult?.createSourceMap?.()?.mappings
    );
  });

  it('extracts again once the component is edited', async () => {
    const onExtract = vi.fn(persistDictionary);
    const options = {
      configuration,
      declarationOnly: true,
      cache: true,
      onExtract,
    };

    await extractContent(componentFilePath, 'react-intlayer', {
      ...options,
      code: componentCode,
    });
    await extractContent(componentFilePath, 'react-intlayer', {
      ...options,
      code: `export const Home = () => <h1>Hello there</h1>;`,
    });

    expect(onExtract).toHaveBeenCalledTimes(2);
  });

  it('extracts every time when compiler.cache is false', async () => {
    const onExtract = vi.fn(persistDictionary);
    const options = {
      configuration: {
        ...configuration,
        compiler: { ...configuration.compiler, cache: false },
      },
      code: componentCode,
      declarationOnly: true,
      cache: true,
      onExtract,
    };

    await extractContent(componentFilePath, 'react-intlayer', options);
    await extractContent(componentFilePath, 'react-intlayer', options);

    expect(onExtract).toHaveBeenCalledTimes(2);
  });

  it('caches a file without extractable content', () => {
    const onExtract = vi.fn(persistDictionary);
    const options = {
      configuration,
      code: `export const add = (a: number, b: number) => a + b;`,
      declarationOnly: true,
      cache: true,
      onExtract,
    };

    expect(
      extractContentSync(componentFilePath, 'react-intlayer', options)
    ).toBeUndefined();
    expect(
      extractContentSync(componentFilePath, 'react-intlayer', options)
    ).toBeUndefined();
    expect(onExtract).not.toHaveBeenCalled();
  });
});
