import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  type FillJournal,
  getFillJournalPath,
  getStalePaths,
  readFillJournal,
  recordTranslations,
  writeFillJournal,
} from './fillJournal';
import type { TextsByPath } from './translationTexts';

const FR = 'fr' as Locale;
const DE = 'de' as Locale;

const texts = (record: Record<string, string>): TextsByPath =>
  new Map(Object.entries(record));

const record = (
  previousEntries: FillJournal[string] | undefined,
  source: Record<string, string>,
  translations: Record<string, Record<string, string>>,
  filledLocales: string[] = []
) =>
  recordTranslations(
    previousEntries,
    texts(source),
    new Map(
      Object.entries(translations).map(([locale, translated]) => [
        locale as Locale,
        { texts: texts(translated), isFilled: filledLocales.includes(locale) },
      ])
    )
  );

describe('stale translations', () => {
  const entries = record(
    undefined,
    { title: 'Hello' },
    { fr: { title: 'Bonjour' }, de: { title: 'Hallo' } }
  );

  it('trusts the texts of a first fill', () => {
    expect(
      getStalePaths(
        undefined,
        FR,
        texts({ title: 'Hi' }),
        texts({ title: 'Bonjour' })
      )
    ).toEqual([]);
  });

  it('finds the translations of a changed source', () => {
    const getPaths = (source: string, target: string) =>
      getStalePaths(
        entries,
        FR,
        texts({ title: source }),
        texts({ title: target })
      );

    expect(getPaths('Hello', 'Bonjour')).toEqual([]);
    expect(getPaths('Welcome', 'Bonjour')).toEqual(['title']);
  });

  it('keeps a translation updated by hand with its source', () => {
    expect(
      getStalePaths(
        entries,
        FR,
        texts({ title: 'Welcome' }),
        texts({ title: 'Bienvenue' })
      )
    ).toEqual([]);
  });

  it('leaves the locales that were not filled stale', () => {
    const source = { title: 'Welcome' };
    const nextEntries = record(
      entries,
      source,
      { fr: { title: 'Bienvenue' }, de: { title: 'Hallo' } },
      ['fr']
    );

    expect(
      getStalePaths(
        nextEntries,
        FR,
        texts(source),
        texts({ title: 'Bienvenue' })
      )
    ).toEqual([]);
    expect(
      getStalePaths(nextEntries, DE, texts(source), texts({ title: 'Hallo' }))
    ).toEqual(['title']);
    // Still stale after another fill without German
    expect(
      getStalePaths(
        record(nextEntries, source, { de: { title: 'Hallo' } }),
        DE,
        texts(source),
        texts({ title: 'Hallo' })
      )
    ).toEqual(['title']);
  });

  it('accepts a new translation identical to the previous one', () => {
    const source = { title: 'Hello!' };
    const nextEntries = record(entries, source, { fr: { title: 'Bonjour' } }, [
      'fr',
    ]);

    expect(
      getStalePaths(nextEntries, FR, texts(source), texts({ title: 'Bonjour' }))
    ).toEqual([]);
  });

  it('forgets the removed texts', () => {
    expect(record(entries, {}, { fr: { title: 'Bonjour' } })).toEqual({});
  });
});

describe('journal file', () => {
  let baseDir: string;
  let configuration: IntlayerConfig;

  beforeEach(() => {
    baseDir = mkdtempSync(join(tmpdir(), 'fill-journal-'));
    configuration = {
      system: { baseDir },
      dictionary: {},
      log: { mode: 'disabled' },
    } as unknown as IntlayerConfig;
  });

  afterEach(() => {
    rmSync(baseDir, { recursive: true, force: true });
  });

  it('follows the configuration', () => {
    expect(getFillJournalPath(configuration)).toBe(
      join(baseDir, 'intlayer.journal.json')
    );
    expect(
      getFillJournalPath({
        ...configuration,
        dictionary: { fillJournal: false },
      })
    ).toBeUndefined();
  });

  it('writes sorted entries, and reads them back', async () => {
    const journalPath = join(baseDir, 'journal.json');

    expect(await readFillJournal(journalPath, configuration)).toEqual({});

    await writeFillJournal(
      journalPath,
      { second: { b: '1 fr:2', a: '1 fr:2' }, first: { a: '1' }, empty: {} },
      {}
    );

    const journal = await readFillJournal(journalPath, configuration);

    expect(JSON.stringify(journal)).toBe(
      '{"first":{"a":"1"},"second":{"a":"1 fr:2","b":"1 fr:2"}}'
    );
  });

  it('writes nothing without a change', async () => {
    const journalPath = join(baseDir, 'journal.json');

    await writeFillJournal(journalPath, { empty: {} }, {});
    expect(existsSync(journalPath)).toBe(false);
  });

  it('never replaces a file it cannot read', async () => {
    const journalPath = join(baseDir, 'journal.json');

    writeFileSync(journalPath, '<<<<<<< HEAD');
    expect(await readFillJournal(journalPath, configuration)).toBeUndefined();
    expect(readFileSync(journalPath, 'utf8')).toBe('<<<<<<< HEAD');
  });
});
