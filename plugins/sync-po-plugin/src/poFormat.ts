import type { FormatCodec } from '@intlayer/engine/syncPluginKit';
import type { Locale } from '@intlayer/types/allLocales';
import {
  createPOEntry,
  createPOHeader,
  FUZZY_FLAG,
  type PortableObjectEntry,
  parsePOFile,
  renderPOFile,
  setPOEntryTranslation,
} from './poFile';

/**
 * Separator between `msgctxt` and `msgid` in the dictionary key of a message
 * with a context, as gettext joins them in compiled catalogs.
 */
export const PO_CONTEXT_SEPARATOR = '\u0004';

export type ParsePOOptions = {
  /** Locale of the file. */
  locale?: string;
  /**
   * Source language of the messages. In its file an untranslated message
   * reads as its `msgid`; in other locales it is left out as missing.
   */
  defaultLocale?: string;
};

export type SerializePOOptions = {
  /** Source language of the messages, see {@link ParsePOOptions}. */
  defaultLocale?: string;
  /**
   * Current content of the file. When given, translations are merged into it
   * and everything else (comments, header, plural and obsolete entries) is
   * kept as is.
   */
  previous?: string;
};

/** Dictionary key of an entry: its `msgid`, prefixed by its `msgctxt`. */
export const getPOEntryKey = ({
  msgctxt,
  msgid,
}: Pick<PortableObjectEntry, 'msgctxt' | 'msgid'>): string =>
  msgctxt === undefined ? msgid : `${msgctxt}${PO_CONTEXT_SEPARATOR}${msgid}`;

/** Inverse of {@link getPOEntryKey}. */
const splitPOEntryKey = (
  key: string
): Pick<PortableObjectEntry, 'msgctxt' | 'msgid'> => {
  const separatorIndex = key.indexOf(PO_CONTEXT_SEPARATOR);

  if (separatorIndex === -1) return { msgid: key };

  return {
    msgctxt: key.slice(0, separatorIndex),
    msgid: key.slice(separatorIndex + 1),
  };
};

/** Whether an entry is an active `msgid`/`msgstr` pair (header included). */
const hasActiveMsgstr = (entry: PortableObjectEntry): boolean =>
  entry.msgstrLineIndex !== -1 && !entry.isObsolete;

/** Whether an entry is the header (`msgid ""` without context). */
const isPOHeader = (entry: PortableObjectEntry): boolean =>
  hasActiveMsgstr(entry) && entry.msgid === '' && entry.msgctxt === undefined;

/** Whether an entry is an active message, not the header nor obsolete. */
const isPOMessage = (entry: PortableObjectEntry): boolean =>
  hasActiveMsgstr(entry) && !isPOHeader(entry);

/**
 * Value a singular entry gives to the dictionary. An empty or fuzzy
 * translation is not one: gettext shows the `msgid` instead, which is the
 * right text only in the source language.
 */
const getPOEntryValue = (
  entry: PortableObjectEntry,
  isSourceLocale: boolean
): string | undefined => {
  const [translation] = entry.msgstr;

  if (translation && !entry.flags.includes(FUZZY_FLAG)) return translation;

  return isSourceLocale ? entry.msgid : undefined;
};

const isSourceLocaleFile = ({
  locale,
  defaultLocale,
}: ParsePOOptions): boolean => locale !== undefined && locale === defaultLocale;

/**
 * Parses a PO file into a flat `msgid → msgstr` record.
 *
 * - A message with a `msgctxt` is keyed `msgctxt + '\u0004' + msgid`.
 * - Untranslated and fuzzy messages are left out, except in the source
 *   language where they read as their `msgid`.
 * - The header, obsolete and plural messages are not mapped (plural messages
 *   stay in the file on write).
 */
export const parsePO = (
  fileContent: string,
  options: ParsePOOptions = {}
): Record<string, string> => {
  const isSourceLocale = isSourceLocaleFile(options);
  const messages = new Map<string, string>();

  for (const entry of parsePOFile(fileContent).entries) {
    if (!isPOMessage(entry) || entry.msgidPlural !== undefined) continue;

    const key = getPOEntryKey(entry);
    const value = getPOEntryValue(entry, isSourceLocale);

    // A duplicated message is invalid PO: keep the first, as on write
    if (value === undefined || messages.has(key)) continue;

    messages.set(key, value);
  }

  return Object.fromEntries(messages);
};

/**
 * Serializes a flat key → value record to PO.
 *
 * With `options.previous`, the record is merged into the existing file: a
 * changed translation replaces its `msgstr` (and clears `fuzzy`), a new key is
 * appended, and every other line is kept. A file without changes is returned
 * unchanged. Non-string values have no PO mapping and are skipped.
 */
export const serializePO = (
  content: Record<string, unknown>,
  locale?: string,
  { defaultLocale, previous }: SerializePOOptions = {}
): string => {
  const isSourceLocale = isSourceLocaleFile({ locale, defaultLocale });
  const document =
    previous === undefined
      ? { entries: [createPOHeader(locale)], lineEnding: '\n' as const }
      : parsePOFile(previous);

  const entries = [...document.entries];
  const entryIndexByKey = new Map<string, number>();

  entries.forEach((entry, index) => {
    const key = getPOEntryKey(entry);
    if (isPOMessage(entry) && !entryIndexByKey.has(key)) {
      entryIndexByKey.set(key, index);
    }
  });

  let hasChanges = previous === undefined;

  for (const [key, value] of Object.entries(content)) {
    if (typeof value !== 'string') continue;

    const index = entryIndexByKey.get(key);

    if (index === undefined) {
      entries.push(createPOEntry({ ...splitPOEntryKey(key), msgstr: value }));
      entryIndexByKey.set(key, entries.length - 1);
      hasChanges = true;
      continue;
    }

    const entry = entries[index]!;

    // Plural messages are not mapped yet: the file keeps its own forms.
    // An empty value is no translation, so it never clears one.
    if (
      entry.msgidPlural !== undefined ||
      value === '' ||
      getPOEntryValue(entry, isSourceLocale) === value
    ) {
      continue;
    }

    entries[index] = setPOEntryTranslation(entry, value);
    hasChanges = true;
  }

  if (!hasChanges && previous !== undefined) return previous;

  return renderPOFile({
    ...document,
    entries: entries.some(isPOHeader)
      ? entries
      : [createPOHeader(locale), ...entries],
  });
};

/**
 * PO payload codec bridging {@link parsePO} / {@link serializePO} to the
 * sync-plugin kit.
 *
 * @param options.locale - Locale every file is read as, overriding the one
 * discovered from its path (`loadPO({ locale })`).
 */
export const createPOCodec = (
  options: { locale?: Locale } = {}
): FormatCodec => ({
  parse: (raw, { locale, defaultLocale }) =>
    parsePO(raw, { locale: options.locale ?? locale, defaultLocale }),
  serialize: (content, { locale, defaultLocale, previous }) =>
    serializePO(content, locale, { defaultLocale, previous }),
});

/** PO codec using the locale discovered from each file path. */
export const poCodec: FormatCodec = createPOCodec();
