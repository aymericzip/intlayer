import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { Dictionary } from '@intlayer/types/dictionary';
import { parseBuiltDictionaries } from './parseBuiltDictionaries';

/** A built dictionary file as last read, and the version of the file. */
type DictionaryFile = {
  modifiedTime: number;
  size: number;
  dictionaries: Dictionary[];
};

/** Reads the built dictionaries of a directory, by dictionary key. */
export type DictionaryReader = (
  unmergedDictionariesDir: string
) => Record<string, Dictionary[]>;

const DICTIONARY_FILE_EXTENSION = '.json';

const listDictionaryFileNames = (directory: string): string[] => {
  try {
    return readdirSync(directory).filter((fileName) =>
      fileName.endsWith(DICTIONARY_FILE_EXTENSION)
    );
  } catch {
    // Nothing built yet
    return [];
  }
};

/**
 * Create a reader parsing each built dictionary file again only when it
 * changed: a project may hold thousands of them, read while the user types.
 *
 * A file met while a build writes or removes it keeps its previous content, or
 * is left out until the next read.
 */
export const createDictionaryReader = (): DictionaryReader => {
  const filesByDirectory = new Map<string, Map<string, DictionaryFile>>();

  return (unmergedDictionariesDir) => {
    const previousFiles = filesByDirectory.get(unmergedDictionariesDir);
    const files = new Map<string, DictionaryFile>();

    const readDictionaryFile = (fileName: string): DictionaryFile | null => {
      const filePath = join(unmergedDictionariesDir, fileName);
      const previousFile = previousFiles?.get(fileName);

      try {
        const { mtimeMs: modifiedTime, size } = statSync(filePath);

        if (
          previousFile?.modifiedTime === modifiedTime &&
          previousFile.size === size
        ) {
          return previousFile;
        }

        return {
          modifiedTime,
          size,
          dictionaries: parseBuiltDictionaries(readFileSync(filePath, 'utf-8')),
        };
      } catch {
        return previousFile ?? null;
      }
    };

    for (const fileName of listDictionaryFileNames(unmergedDictionariesDir)) {
      const file = readDictionaryFile(fileName);

      if (file) files.set(fileName, file);
    }

    filesByDirectory.set(unmergedDictionariesDir, files);

    return Object.fromEntries(
      [...files].map(([fileName, { dictionaries }]) => [
        basename(fileName, DICTIONARY_FILE_EXTENSION),
        dictionaries,
      ])
    );
  };
};
