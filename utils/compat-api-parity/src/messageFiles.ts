import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/**
 * Helpers reading the message files of a library through a content rule, as
 * the build does, so that a compat adapter is tested on what it really
 * receives rather than on hand-written dictionaries.
 */

/** Fields of a content rule describing the files of a library. */
export type MessageFileRule = {
  format?: string;
  content?: string | ((variables: { key: string; locale: string }) => string);
  splitKeys?: boolean | 'key-prefix';
};

/** Dictionary with the translations of each field hoisted to its root. */
export type MessageFileDictionary = {
  key: string;
  content: { nodeType: 'translation'; translation: Record<string, unknown> };
};

/**
 * `loadCatalogDictionaries` of `@intlayer/engine/catalog`. Its configuration
 * is a partial one here, hence `never`.
 */
export type LoadCatalogDictionaries = (
  configuration: never
) => Promise<{ key: string; locale?: string; content?: unknown }[]>;

export type BuildMessageFileDictionariesOptions = {
  /** Files of the project by path: text, or JSON data. */
  files: Record<string, unknown>;
  /** Content rule reading them. */
  rule: MessageFileRule;
  locales: string[];
  /** Passed in: this package does not depend on the engine. */
  loadCatalogDictionaries: LoadCatalogDictionaries;
};

/**
 * Dictionaries of message files as built: one per key, its locales merged
 * into a translation node at the root.
 */
export const buildMessageFileDictionaries = async ({
  files,
  rule,
  locales,
  loadCatalogDictionaries,
}: BuildMessageFileDictionariesOptions): Promise<
  Record<string, MessageFileDictionary>
> => {
  const baseDir = await mkdtemp(join(tmpdir(), 'compat-message-files-'));

  try {
    for (const [filePath, content] of Object.entries(files)) {
      await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
      await writeFile(
        join(baseDir, filePath),
        typeof content === 'string' ? content : JSON.stringify(content)
      );
    }

    const configuration = {
      system: {
        baseDir,
        cacheDir: join(baseDir, '.intlayer/cache'),
        tempDir: join(baseDir, '.intlayer/tmp'),
        unmergedDictionariesDir: join(baseDir, '.intlayer/unmerged'),
      },
      internationalization: { locales, defaultLocale: locales[0] },
      content: {
        rules: [
          { ...rule, exclude: ['**/node_modules/**', '**/.intlayer/**'] },
        ],
        exclude: ['**/node_modules/**', '**/.intlayer/**'],
        codeDirectories: [],
      },
      dictionary: { location: 'local' },
      log: { mode: 'disabled' },
    };

    const dictionaries: Record<string, MessageFileDictionary> = {};
    const loadedDictionaries = await loadCatalogDictionaries(
      configuration as never
    );

    for (const { key, locale, content } of loadedDictionaries) {
      dictionaries[key] = {
        key,
        content: {
          nodeType: 'translation',
          translation: {
            ...dictionaries[key]?.content.translation,
            [locale as string]: content,
          },
        },
      };
    }

    return dictionaries;
  } finally {
    await rm(baseDir, { recursive: true, force: true });
  }
};
