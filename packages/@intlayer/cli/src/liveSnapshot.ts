import { readFileSync, rmSync, statSync } from 'node:fs';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FlagAPI } from '@intlayer/api';
import type { LiveBootSnapshot } from '@intlayer/core/live';
import { getPerLocaleDictionary } from '@intlayer/core/plugins';
import { writeFileIfChanged } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { toPublicDictionary } from './liveDictionaries';
import type { LiveServerState } from './liveServerState';

/** Only the user running `intlayer live` reads the file. */
const PRIVATE_FILE_MODE = 0o600;

/** Studio content kept between two runs (`--snapshot`). */
export type StudioSnapshot = {
  version: 1;
  /** Time of the last change saved, in milliseconds. */
  savedAt: number;
  dictionaries: Dictionary[];
  flags: FlagAPI[];
};

/**
 * Reads the Studio content saved by the previous run.
 *
 * @param snapshotPath - Path given to `--snapshot`.
 * @param dictionariesDirectory - Dictionaries of the build: a more recent
 * build already holds the Studio content of its time.
 * @returns `undefined` when missing, invalid or older than the build.
 */
export const readStudioSnapshot = (
  snapshotPath: string,
  dictionariesDirectory: string
): StudioSnapshot | undefined => {
  try {
    const snapshot = JSON.parse(
      readFileSync(snapshotPath, 'utf-8')
    ) as StudioSnapshot;

    if (
      snapshot.version !== 1 ||
      !Array.isArray(snapshot.dictionaries) ||
      !Array.isArray(snapshot.flags)
    ) {
      return undefined;
    }

    // `mtimeMs` has decimals, unlike `savedAt`: both may be the same millisecond
    const builtAt = Math.floor(statSync(dictionariesDirectory).mtimeMs);

    return snapshot.savedAt >= builtAt ? snapshot : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Saves the Studio content for the next run. The file is replaced in one step:
 * a crash never leaves a partial one.
 */
export const writeStudioSnapshot = async (
  snapshotPath: string,
  content: Pick<StudioSnapshot, 'dictionaries' | 'flags'>
): Promise<void> => {
  const snapshot: StudioSnapshot = {
    version: 1,
    savedAt: Date.now(),
    ...content,
  };

  await writeFileIfChanged(snapshotPath, JSON.stringify(snapshot));
};

export type LiveBootFile = {
  /** Path given to the application server. */
  path: string;
  /** Writes the current live content. */
  write: () => Promise<void>;
  remove: () => void;
};

/**
 * Creates the file the `--with` application reads before its first render, in
 * the temporary directory: the dictionaries changed since the build, in every
 * locale.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param liveServerState - The state of `intlayer live`.
 * @returns `undefined` when nothing can be written (read-only disk): the
 * application then loads the live content after its first reads.
 */
export const createLiveBootFile = async (
  configuration: IntlayerConfig,
  liveServerState: LiveServerState
): Promise<LiveBootFile | undefined> => {
  const { locales, defaultLocale } = configuration.internationalization;

  const getContent = (): string => {
    const snapshot: LiveBootSnapshot = {
      tag: liveServerState.getTag(),
      state: liveServerState.getState(),
      dictionaries: liveServerState
        .getChangedDictionaries()
        .flatMap((dictionary) =>
          locales.map((locale) => ({
            ...toPublicDictionary(
              getPerLocaleDictionary(dictionary, locale, defaultLocale)
            ),
            locale: locale as Dictionary['locale'],
            revision: dictionary.revision,
          }))
        ),
    };

    return JSON.stringify(snapshot);
  };

  let directory: string;

  try {
    directory = await mkdtemp(join(tmpdir(), 'intlayer-live-'));
  } catch {
    return undefined;
  }

  const path = join(directory, 'boot.json');
  const remove = () => rmSync(directory, { recursive: true, force: true });

  try {
    await writeFile(path, getContent(), { mode: PRIVATE_FILE_MODE });
  } catch {
    remove();
    return undefined;
  }

  return {
    path,
    write: async () => {
      await writeFileIfChanged(path, getContent());
    },
    remove,
  };
};
