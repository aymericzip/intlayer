/**
 * Lossless model of a gettext PO document.
 *
 * Every entry keeps the source lines it was read from, so a document is
 * written back unchanged except for the translations that were replaced:
 * comments, references, flags, headers, plural and obsolete entries survive.
 */

/** Line ending of a PO document, kept on write. */
export type PortableObjectLineEnding = '\n' | '\r\n';

/**
 * One block of a PO document: a message, the header (`msgid ""`), or a block
 * without `msgstr` (stray comments) kept verbatim.
 */
export type PortableObjectEntry = {
  /** Source lines of the entry, comments included, without blank separators. */
  lines: string[];
  /** Disambiguation context (`msgctxt`). */
  msgctxt?: string;
  /** Source message (`msgid`), empty for the header. */
  msgid: string;
  /** Source plural message (`msgid_plural`). */
  msgidPlural?: string;
  /** Translations indexed by plural form (`msgstr` or `msgstr[n]`). */
  msgstr: string[];
  /** Flags of the `#,` comment, such as `fuzzy` or `c-format`. */
  flags: string[];
  /** Whether the entry is commented out as obsolete (`#~`). */
  isObsolete: boolean;
  /** Index in `lines` of the first `msgstr` line, `-1` when there is none. */
  msgstrLineIndex: number;
};

/** A PO document as an ordered list of entries. */
export type PortableObjectDocument = {
  entries: PortableObjectEntry[];
  lineEnding: PortableObjectLineEnding;
};

/** Flag gettext tools set on a translation that needs review. */
export const FUZZY_FLAG = 'fuzzy';

const STRING_LITERAL_PATTERN = String.raw`"((?:[^"\\]|\\.)*)"`;

/** `msgid "…"`, `msgstr[1] "…"`… : keyword, plural index, escaped value. */
const KEYWORD_LINE_PATTERN = new RegExp(
  String.raw`^(msgctxt|msgid_plural|msgid|msgstr)(?:\[(\d+)\])?\s*${STRING_LITERAL_PATTERN}\s*$`
);

/** `"…"` continuing the value of the previous keyword. */
const CONTINUATION_LINE_PATTERN = new RegExp(
  String.raw`^\s*${STRING_LITERAL_PATTERN}\s*$`
);

/** Prefix of obsolete entry lines (`#~ msgid "…"`), not `#~|` comments. */
const OBSOLETE_LINE_PREFIX = /^#~(?!\|)\s?/;

const UNESCAPED_CHARACTERS: Record<string, string> = {
  n: '\n',
  t: '\t',
  r: '\r',
  a: '\u0007',
  b: '\b',
  f: '\f',
  v: '\v',
  '"': '"',
  '\\': '\\',
};

const ESCAPED_CHARACTERS: Record<string, string> = {
  '\\': '\\\\',
  '"': '\\"',
  '\n': '\\n',
  '\t': '\\t',
  '\r': '\\r',
};

/**
 * Decodes the C escape sequences of a PO string literal in a single pass, so
 * `\\n` stays a backslash followed by `n`.
 */
export const unescapePOString = (value: string): string =>
  value.replace(
    /\\(.)/g,
    (_sequence, character: string) =>
      UNESCAPED_CHARACTERS[character] ?? character
  );

/** Encodes a string as the content of a PO string literal. */
export const escapePOString = (value: string): string =>
  value.replace(
    /[\\"\n\t\r]/g,
    (character) => ESCAPED_CHARACTERS[character] ?? character
  );

/** Reads the flags of a `#, fuzzy, c-format` comment line. */
const parseFlagsLine = (line: string): string[] =>
  line
    .slice(2)
    .split(',')
    .map((flag) => flag.trim())
    .filter(Boolean);

type PortableObjectField = 'msgctxt' | 'msgid' | 'msgidPlural';

/** Mutable state of the entry being read; values are still escaped. */
type EntryDraft = {
  lines: string[];
  fields: Partial<Record<PortableObjectField, string>>;
  msgstr: string[];
  flags: string[];
  isObsolete: boolean;
  hasKeyword: boolean;
  msgstrLineIndex: number;
  /** Field the next continuation line appends to. */
  currentField?: PortableObjectField | number;
};

const createEntryDraft = (): EntryDraft => ({
  lines: [],
  fields: {},
  msgstr: [],
  flags: [],
  isObsolete: false,
  hasKeyword: false,
  msgstrLineIndex: -1,
});

const toEntry = (draft: EntryDraft): PortableObjectEntry => {
  const { msgctxt, msgid, msgidPlural } = draft.fields;

  return {
    lines: draft.lines,
    ...(msgctxt !== undefined && { msgctxt: unescapePOString(msgctxt) }),
    msgid: unescapePOString(msgid ?? ''),
    ...(msgidPlural !== undefined && {
      msgidPlural: unescapePOString(msgidPlural),
    }),
    // `Array.from` also fills the holes of skipped plural indexes
    msgstr: Array.from(draft.msgstr, (value) => unescapePOString(value ?? '')),
    flags: draft.flags,
    isObsolete: draft.isObsolete,
    msgstrLineIndex: draft.msgstrLineIndex,
  };
};

/**
 * Parses a PO document into entries that keep their source lines.
 *
 * Entries are split on blank lines, and also where a new message starts
 * without one (a comment, `msgctxt` or `msgid` after a `msgstr`).
 */
export const parsePOFile = (fileContent: string): PortableObjectDocument => {
  const entries: PortableObjectEntry[] = [];
  let draft = createEntryDraft();

  const closeEntry = () => {
    if (draft.lines.length > 0) entries.push(toEntry(draft));
    draft = createEntryDraft();
  };

  for (const line of fileContent.split(/\r\n|\r|\n/)) {
    if (line.trim() === '') {
      closeEntry();
      continue;
    }

    const isObsoleteLine = OBSOLETE_LINE_PREFIX.test(line);
    const lineContent = isObsoleteLine
      ? line.replace(OBSOLETE_LINE_PREFIX, '')
      : line;
    const keywordMatch = lineContent.match(KEYWORD_LINE_PATTERN);
    const continuationMatch = keywordMatch
      ? null
      : lineContent.match(CONTINUATION_LINE_PATTERN);
    const keyword = keywordMatch?.[1];

    const continuesMsgstr =
      keyword === 'msgstr' ||
      (continuationMatch !== null && typeof draft.currentField === 'number');
    const startsMessage =
      (keyword === 'msgctxt' || keyword === 'msgid') &&
      draft.fields.msgid !== undefined;
    const switchesObsolete =
      draft.hasKeyword &&
      (keywordMatch !== null || continuationMatch !== null) &&
      isObsoleteLine !== draft.isObsolete;

    if (
      (draft.msgstrLineIndex !== -1 && !continuesMsgstr) ||
      startsMessage ||
      switchesObsolete
    ) {
      closeEntry();
    }

    draft.lines.push(line);

    if (keywordMatch) {
      const [, , pluralIndex, value = ''] = keywordMatch;
      draft.hasKeyword = true;
      draft.isObsolete ||= isObsoleteLine;

      if (keyword === 'msgstr') {
        const formIndex = Number(pluralIndex ?? 0);
        if (draft.msgstrLineIndex === -1) {
          draft.msgstrLineIndex = draft.lines.length - 1;
        }
        draft.msgstr[formIndex] = value;
        draft.currentField = formIndex;
        continue;
      }

      const field: PortableObjectField =
        keyword === 'msgid_plural'
          ? 'msgidPlural'
          : (keyword as 'msgctxt' | 'msgid');
      draft.fields[field] = value;
      draft.currentField = field;
      continue;
    }

    if (continuationMatch && draft.currentField !== undefined) {
      const value = continuationMatch[1] ?? '';
      const { currentField } = draft;

      if (typeof currentField === 'number') {
        draft.msgstr[currentField] =
          `${draft.msgstr[currentField] ?? ''}${value}`;
      } else {
        draft.fields[currentField] =
          `${draft.fields[currentField] ?? ''}${value}`;
      }
      continue;
    }

    if (line.startsWith('#,')) {
      draft.flags.push(...parseFlagsLine(line));
    }

    // Comments and unknown lines are kept verbatim and end the current value
    draft.currentField = undefined;
  }

  closeEntry();

  return {
    entries,
    lineEnding: fileContent.includes('\r\n') ? '\r\n' : '\n',
  };
};

/** Renders a document, entries separated by one blank line. */
export const renderPOFile = ({
  entries,
  lineEnding,
}: PortableObjectDocument): string =>
  `${entries.map((entry) => entry.lines.join(lineEnding)).join(`${lineEnding}${lineEnding}`)}${lineEnding}`;

/**
 * Renders `keyword "value"`. A value spanning several lines follows the
 * gettext layout: an empty first string, then one string per line.
 */
export const renderPOKeyword = (keyword: string, value: string): string[] => {
  const segments = value.split(/(?<=\n)/);

  if (segments.length <= 1) return [`${keyword} "${escapePOString(value)}"`];

  return [
    `${keyword} ""`,
    ...segments.map((segment) => `"${escapePOString(segment)}"`),
  ];
};

/** Creates a singular message entry. */
export const createPOEntry = ({
  msgctxt,
  msgid,
  msgstr,
}: {
  msgctxt?: string;
  msgid: string;
  msgstr: string;
}): PortableObjectEntry => {
  const sourceLines = [
    ...(msgctxt === undefined ? [] : renderPOKeyword('msgctxt', msgctxt)),
    ...renderPOKeyword('msgid', msgid),
  ];

  return {
    lines: [...sourceLines, ...renderPOKeyword('msgstr', msgstr)],
    ...(msgctxt !== undefined && { msgctxt }),
    msgid,
    msgstr: [msgstr],
    flags: [],
    isObsolete: false,
    msgstrLineIndex: sourceLines.length,
  };
};

/** Creates the header entry (`msgid ""`) of a new document. */
export const createPOHeader = (locale?: string): PortableObjectEntry =>
  createPOEntry({
    msgid: '',
    msgstr: [
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
      ...(locale ? [`Language: ${locale}`] : []),
      'MIME-Version: 1.0',
    ]
      .map((field) => `${field}\n`)
      .join(''),
  });

/**
 * Replaces the singular translation of an entry, keeping its comments.
 * A fuzzy entry counts as reviewed afterwards: the `fuzzy` flag and the
 * `#|` previous-message comments are dropped.
 */
export const setPOEntryTranslation = (
  entry: PortableObjectEntry,
  msgstr: string
): PortableObjectEntry => {
  const isFuzzy = entry.flags.includes(FUZZY_FLAG);

  const leadingLines = entry.lines
    .slice(0, entry.msgstrLineIndex)
    .flatMap((line) => {
      if (!isFuzzy) return [line];
      if (line.startsWith('#|')) return [];
      if (!line.startsWith('#,')) return [line];

      const flags = parseFlagsLine(line).filter((flag) => flag !== FUZZY_FLAG);

      return flags.length > 0 ? [`#, ${flags.join(', ')}`] : [];
    });

  return {
    ...entry,
    lines: [...leadingLines, ...renderPOKeyword('msgstr', msgstr)],
    msgstr: [msgstr],
    flags: entry.flags.filter((flag) => flag !== FUZZY_FLAG),
    msgstrLineIndex: leadingLines.length,
  };
};
