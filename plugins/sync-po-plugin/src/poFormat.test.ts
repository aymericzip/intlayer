import { describe, expect, it } from 'bun:test';
import { parsePOFile } from './poFile';
import {
  createPOCodec,
  PO_CONTEXT_SEPARATOR,
  parsePO,
  serializePO,
} from './poFormat';

/** Joins lines into a PO document ending with a newline. */
const po = (...lines: string[]): string => `${lines.join('\n')}\n`;

const CATALOG = po(
  '# Translator comment',
  'msgid ""',
  'msgstr ""',
  '"Project-Id-Version: demo\\n"',
  '"Language: fr\\n"',
  '"Plural-Forms: nplurals=2; plural=(n > 1);\\n"',
  '',
  '#. Extracted comment',
  '#: src/App.tsx:12',
  '#, c-format',
  'msgid "Hello %(name)s"',
  'msgstr "Bonjour %(name)s"',
  '',
  'msgctxt "menu"',
  'msgid "Open"',
  'msgstr "Ouvrir"',
  '',
  'msgctxt "state"',
  'msgid "Open"',
  'msgstr "Ouvert"',
  '',
  'msgid "One item"',
  'msgid_plural "%(count)s items"',
  'msgstr[0] "Un article"',
  'msgstr[1] "%(count)s articles"',
  '',
  'msgid ""',
  '"A long message wrapped "',
  '"by msgmerge"',
  'msgstr ""',
  '"Un long message replié "',
  '"par msgmerge"',
  '',
  '#, fuzzy',
  '#| msgid "Old source"',
  'msgid "Guess"',
  'msgstr "Supposition"',
  '',
  'msgid "Untranslated"',
  'msgstr ""',
  '',
  '#~ msgid "Obsolete"',
  '#~ msgstr "Obsolète"'
);

describe('parsePO', () => {
  const messages = parsePO(CATALOG, { locale: 'fr', defaultLocale: 'en' });

  it('reads single-line and wrapped messages', () => {
    expect(messages['Hello %(name)s']).toBe('Bonjour %(name)s');
    expect(messages['A long message wrapped by msgmerge']).toBe(
      'Un long message replié par msgmerge'
    );
  });

  it('keys messages with a context by msgctxt + separator + msgid', () => {
    expect(messages[`menu${PO_CONTEXT_SEPARATOR}Open`]).toBe('Ouvrir');
    expect(messages[`state${PO_CONTEXT_SEPARATOR}Open`]).toBe('Ouvert');
    expect(messages.Open).toBeUndefined();
  });

  it('leaves out the header, plural, obsolete, fuzzy and empty messages', () => {
    expect(Object.keys(messages).sort()).toEqual(
      [
        'A long message wrapped by msgmerge',
        'Hello %(name)s',
        `menu${PO_CONTEXT_SEPARATOR}Open`,
        `state${PO_CONTEXT_SEPARATOR}Open`,
      ].sort()
    );
  });

  it('reads an untranslated message as its msgid in the source locale', () => {
    const source = po(
      'msgid "Untranslated"',
      'msgstr ""',
      '',
      '#, fuzzy',
      'msgid "Fuzzy"',
      'msgstr "Draft"'
    );

    expect(parsePO(source, { locale: 'en', defaultLocale: 'en' })).toEqual({
      Untranslated: 'Untranslated',
      Fuzzy: 'Fuzzy',
    });
  });

  it('decodes escape sequences in a single pass', () => {
    const source = po(
      'msgid "path"',
      String.raw`msgstr "C:\\new \"dir\"\tend\n"`
    );

    expect(parsePO(source).path).toBe('C:\\new "dir"\tend\n');
  });

  it('splits messages that are not separated by a blank line', () => {
    const source = po(
      'msgid "a"',
      'msgstr "A"',
      '#: file.ts:1',
      'msgid "b"',
      'msgstr "B"'
    );

    expect(parsePO(source)).toEqual({ a: 'A', b: 'B' });
  });

  it('reads CRLF files', () => {
    expect(parsePO('msgid "a"\r\nmsgstr "A"\r\n')).toEqual({ a: 'A' });
  });

  it('keeps a "__proto__" msgid as an own key', () => {
    const parsed = parsePO(po('msgid "__proto__"', 'msgstr "x"'));

    expect(Object.hasOwn(parsed, '__proto__')).toBe(true);
  });
});

describe('serializePO', () => {
  const options = { defaultLocale: 'en', previous: CATALOG };

  it('returns the file unchanged when no translation changed', () => {
    const messages = parsePO(CATALOG, { locale: 'fr', defaultLocale: 'en' });

    expect(serializePO(messages, 'fr', options)).toBe(CATALOG);
  });

  it('keeps an untranslated source-locale message untouched', () => {
    const source = po('msgid ""', 'msgstr ""', '', 'msgid "Hi"', 'msgstr ""');
    const messages = parsePO(source, { locale: 'en', defaultLocale: 'en' });

    expect(
      serializePO(messages, 'en', { defaultLocale: 'en', previous: source })
    ).toBe(source);
  });

  it('replaces only the changed msgstr and keeps every other line', () => {
    const output = serializePO(
      { 'Hello %(name)s': 'Salut %(name)s' },
      'fr',
      options
    );

    expect(output).toBe(
      CATALOG.replace('msgstr "Bonjour %(name)s"', 'msgstr "Salut %(name)s"')
    );
  });

  it('clears the fuzzy flag and previous msgid of a reviewed message', () => {
    const output = serializePO({ Guess: 'Estimation' }, 'fr', options);

    expect(output).toContain('msgid "Guess"\nmsgstr "Estimation"');
    expect(output).not.toContain('#, fuzzy');
    expect(output).not.toContain('#| msgid "Old source"');
  });

  it('keeps other flags when clearing fuzzy', () => {
    const header = ['msgid ""', 'msgstr ""', ''];
    const previous = po(
      ...header,
      '#, fuzzy, c-format',
      'msgid "a"',
      'msgstr "x"'
    );

    expect(serializePO({ a: 'A' }, 'fr', { previous })).toBe(
      po(...header, '#, c-format', 'msgid "a"', 'msgstr "A"')
    );
  });

  it('fills an untranslated message', () => {
    const output = serializePO({ Untranslated: 'Non traduit' }, 'fr', options);

    expect(output).toContain('msgid "Untranslated"\nmsgstr "Non traduit"');
  });

  it('never clears a translation with an empty value', () => {
    expect(serializePO({ 'Hello %(name)s': '' }, 'fr', options)).toBe(CATALOG);
  });

  it('leaves plural messages to the file', () => {
    expect(serializePO({ 'One item': 'Écrasé' }, 'fr', options)).toBe(CATALOG);
  });

  it('writes a message back to its context', () => {
    const output = serializePO(
      { [`state${PO_CONTEXT_SEPARATOR}Open`]: 'Ouverte' },
      'fr',
      options
    );

    expect(output).toContain('msgctxt "menu"\nmsgid "Open"\nmsgstr "Ouvrir"');
    expect(output).toContain('msgctxt "state"\nmsgid "Open"\nmsgstr "Ouverte"');
  });

  it('appends new messages, with their context', () => {
    const output = serializePO(
      { New: 'Nouveau', [`menu${PO_CONTEXT_SEPARATOR}Close`]: 'Fermer' },
      'fr',
      options
    );

    expect(
      output.endsWith(
        po(
          '#~ msgstr "Obsolète"',
          '',
          'msgid "New"',
          'msgstr "Nouveau"',
          '',
          'msgctxt "menu"',
          'msgid "Close"',
          'msgstr "Fermer"'
        )
      )
    ).toBe(true);
  });

  it('writes multi-line values in the gettext layout', () => {
    const output = serializePO({ a: 'line 1\nline 2' }, 'fr');

    expect(output).toContain('msgid "a"\nmsgstr ""\n"line 1\\n"\n"line 2"');
    expect(parsePO(output).a).toBe('line 1\nline 2');
  });

  it('round-trips backslashes and quotes', () => {
    const value = 'C:\\new "dir"\\n';

    expect(parsePO(serializePO({ a: value }, 'fr')).a).toBe(value);
  });

  it('keeps CRLF line endings', () => {
    const previous = 'msgid ""\r\nmsgstr ""\r\n\r\nmsgid "a"\r\nmsgstr "A"\r\n';

    expect(serializePO({ a: 'B', b: 'C' }, 'fr', { previous })).toBe(
      `${previous.replace('"A"', '"B"')}\r\nmsgid "b"\r\nmsgstr "C"\r\n`
    );
  });

  it('creates a file with a header when there is none', () => {
    expect(
      serializePO({ a: 'A', skipped: { nodeType: 'insertion' } }, 'fr')
    ).toBe(
      po(
        'msgid ""',
        'msgstr ""',
        '"Content-Type: text/plain; charset=UTF-8\\n"',
        '"Content-Transfer-Encoding: 8bit\\n"',
        '"Language: fr\\n"',
        '"MIME-Version: 1.0\\n"',
        '',
        'msgid "a"',
        'msgstr "A"'
      )
    );
  });
});

describe('parsePOFile', () => {
  it('reads plural forms, flags and obsolete entries', () => {
    const { entries } = parsePOFile(CATALOG);

    expect(entries.find((entry) => entry.msgid === 'One item')).toMatchObject({
      msgidPlural: '%(count)s items',
      msgstr: ['Un article', '%(count)s articles'],
    });
    expect(entries.find((entry) => entry.msgid === 'Guess')?.flags).toEqual([
      'fuzzy',
    ]);
    expect(entries.at(-1)).toMatchObject({
      msgid: 'Obsolete',
      msgstr: ['Obsolète'],
      isObsolete: true,
    });
  });
});

describe('createPOCodec', () => {
  it('reads every file as the fixed locale when one is given', () => {
    const codec = createPOCodec({ locale: 'en' });
    const source = po('msgid "Hi"', 'msgstr ""');

    expect(codec.parse(source, { locale: 'fr', defaultLocale: 'en' })).toEqual({
      Hi: 'Hi',
    });
  });
});
