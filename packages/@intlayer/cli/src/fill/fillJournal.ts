import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { colorizePath, getAppLogger, x } from '@intlayer/config/logger';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { TextsByPath } from './translationTexts';

/** File of the journal, at the root of the project. */
export const DEFAULT_FILL_JOURNAL = 'intlayer.journal.json';

const JOURNAL_VERSION = 1;

/**
 * State of a text at the last fill: the hash of the source, then the hash of
 * each translation, ex: `1f3b09ac fr:92ac01de es:77b1c0ff@8d2e11b0`. The hash
 * after `@` is the source of a translation left behind.
 */
type JournalEntry = string;

/** Entries by local id of the dictionary, then by path of the text. */
export type FillJournal = Record<string, Record<string, JournalEntry>>;

type TranslationState = { sourceHash: string; targetHash: string };

/** Short hash of a text: it only tells whether the text changed. */
const hashText = (text: string): string =>
  createHash('sha256').update(text).digest('hex').slice(0, 8);

const parseEntry = (
  entry: JournalEntry
): Partial<Record<string, TranslationState>> => {
  const [sourceHash = '', ...translations] = entry.split(' ');

  return Object.fromEntries(
    translations.map((translation) => {
      const [locale = '', hashes = ''] = translation.split(':');
      const [targetHash = '', previousSourceHash] = hashes.split('@');

      return [
        locale,
        { targetHash, sourceHash: previousSourceHash ?? sourceHash },
      ];
    })
  );
};

const isStale = (
  state: TranslationState | undefined,
  source: string,
  target: string
): boolean =>
  state !== undefined &&
  state.sourceHash !== hashText(source) &&
  // A translation edited since then was updated by hand
  state.targetHash === hashText(target);

/**
 * Paths of the translations whose source changed since they were written. A
 * text the journal does not know is trusted.
 *
 * @param entries - Journal of the dictionary.
 * @param locale - Locale of the translations.
 */
export const getStalePaths = (
  entries: FillJournal[string] | undefined,
  locale: Locale,
  sourceTexts: TextsByPath,
  targetTexts: TextsByPath
): string[] =>
  [...sourceTexts].flatMap(([path, source]) => {
    const entry = entries?.[path];
    const target = targetTexts.get(path);

    return entry !== undefined &&
      target !== undefined &&
      isStale(parseEntry(entry)[locale], source, target)
      ? [path]
      : [];
  });

/** Translations of a dictionary in one locale, once the fill is over. */
export type RecordedTranslations = {
  texts: TextsByPath;
  /** Whether the fill just wrote them, from the current source. */
  isFilled: boolean;
};

/**
 * Journal of a dictionary after a fill. A stale translation that was not
 * filled, such as one of a locale left out, stays stale.
 *
 * @param previousEntries - Journal before the fill.
 * @param translations - Translations by locale.
 */
export const recordTranslations = (
  previousEntries: FillJournal[string] | undefined,
  sourceTexts: TextsByPath,
  translations: ReadonlyMap<Locale, RecordedTranslations>
): FillJournal[string] => {
  const entries: FillJournal[string] = {};

  for (const [path, source] of sourceTexts) {
    const previousEntry = previousEntries?.[path];
    const previousStates = previousEntry ? parseEntry(previousEntry) : {};
    const sourceHash = hashText(source);

    const states = [...translations].flatMap(
      ([locale, { texts, isFilled }]) => {
        const target = texts.get(path);

        if (target === undefined) return [];

        const previousState = previousStates[locale];
        const targetHash = hashText(target);

        return !isFilled &&
          previousState &&
          isStale(previousState, source, target)
          ? [`${locale}:${targetHash}@${previousState.sourceHash}`]
          : [`${locale}:${targetHash}`];
      }
    );

    if (states.length > 0) entries[path] = [sourceHash, ...states].join(' ');
  }

  return entries;
};

/** Path of the journal, `undefined` when the project turned it off. */
export const getFillJournalPath = ({
  dictionary,
  system,
}: IntlayerConfig): string | undefined =>
  dictionary?.fillJournal === false
    ? undefined
    : join(system.baseDir, dictionary?.fillJournal ?? DEFAULT_FILL_JOURNAL);

const isMissingFileError = (error: unknown): boolean =>
  error instanceof Error && 'code' in error && error.code === 'ENOENT';

/**
 * Reads the journal of the project.
 *
 * @returns An empty journal for a first fill, `undefined` for a file that
 * cannot be read, such as one left with merge conflicts: it is not replaced.
 */
export const readFillJournal = async (
  journalPath: string,
  configuration: IntlayerConfig
): Promise<FillJournal | undefined> => {
  try {
    const { version, fill } = JSON.parse(await readFile(journalPath, 'utf8'));

    if (version !== JOURNAL_VERSION || typeof fill !== 'object' || !fill) {
      throw new Error('unknown format');
    }

    return fill as FillJournal;
  } catch (error) {
    if (isMissingFileError(error)) return {};

    getAppLogger(configuration)(
      `${x} ${colorizePath(journalPath)} cannot be read: the changed source texts are not translated again. Fix the file, or delete it to start a new one.`,
      { level: 'warn' }
    );

    return undefined;
  }
};

/** Same entries, sorted: two branches then change different lines. */
const sortKeys = <Value>(
  record: Record<string, Value>
): Record<string, Value> =>
  Object.fromEntries(
    Object.entries(record).sort(([first], [second]) =>
      first < second ? -1 : first > second ? 1 : 0
    )
  );

/**
 * Writes the journal, when it changed.
 *
 * @param previousJournal - Journal as read before the fill.
 */
export const writeFillJournal = async (
  journalPath: string,
  journal: FillJournal,
  previousJournal: FillJournal
): Promise<void> => {
  const sortedJournal = sortKeys(
    Object.fromEntries(
      Object.entries(journal)
        .filter(([, entries]) => Object.keys(entries).length > 0)
        .map(([localId, entries]) => [localId, sortKeys(entries)])
    )
  );

  if (JSON.stringify(sortedJournal) === JSON.stringify(previousJournal)) return;

  await writeFile(
    journalPath,
    `${JSON.stringify({ version: JOURNAL_VERSION, fill: sortedJournal }, null, 2)}\n`
  );
};
