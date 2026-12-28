import { describe, expect, it } from 'bun:test';
import {
  createScriptDocument,
  editScriptDocument,
  parseScriptDocument,
} from './scriptDocument';

const NEXT_INTL_SCRIPT = `import type { Messages } from '../types';

// Reviewed by the legal team
const messages = {
  hero: {
    title: 'Hi {name}', // shown on top
    'sub-title': \`It's here\`,
    long:
      'first ' +
      'second',
  },
  steps: ['one', 'two'],
} as const satisfies Messages;

export default messages;
`;

describe('parseScriptDocument', () => {
  it.each([
    ['export default { a: "x" };'],
    ['export default { a: "x" } as const;'],
    ['const en = { a: "x" };\nexport default en;'],
    ['const en: Messages = { a: "x" };\nexport { en as default };'],
    ['export const locale = "en";\nexport const messages = { "a": "x" };'],
    ['const en = { a: "x" };\nexport { en };\nexport type En = typeof en;'],
    ['module.exports = { a: "x" };'],
    ['export = { a: "x" };'],
  ])('finds the exported messages: %s', (source) => {
    expect(parseScriptDocument(source)).toEqual({ a: 'x' });
  });

  it('reads literals', () => {
    expect(parseScriptDocument(NEXT_INTL_SCRIPT)).toEqual({
      hero: {
        title: 'Hi {name}',
        'sub-title': "It's here",
        long: 'first second',
      },
      steps: ['one', 'two'],
    });
  });

  it('names the messages that are code', () => {
    expect(() =>
      parseScriptDocument('export default { hero: { title: getTitle() } };')
    ).toThrow('`hero.title` is computed by code');
    expect(() =>
      parseScriptDocument('export default { hero: { ...shared } };')
    ).toThrow('`hero` is computed by code');
    expect(() => parseScriptDocument('export default getMessages();')).toThrow(
      'cannot edit'
    );
  });
});

describe('editScriptDocument', () => {
  const messages = parseScriptDocument(NEXT_INTL_SCRIPT) as {
    hero: Record<string, unknown>;
    steps: string[];
  };

  it('returns the same source when nothing changed', () => {
    expect(editScriptDocument(NEXT_INTL_SCRIPT, messages)).toBe(
      NEXT_INTL_SCRIPT
    );
  });

  it('only rewrites what changed, in the style of the file', () => {
    expect(
      editScriptDocument(NEXT_INTL_SCRIPT, {
        ...messages,
        hero: { ...messages.hero, title: "It's {name}", cta: 'Say "go"' },
        footer: { 'a-b': 'x', c: { d: 'y' } },
      })
    ).toBe(
      NEXT_INTL_SCRIPT.replace(`'Hi {name}'`, `"It's {name}"`)
        .replace(`      'second',\n`, `      'second',\n    cta: 'Say "go"',\n`)
        .replace(
          `  steps: ['one', 'two'],\n`,
          `  steps: ['one', 'two'],\n  footer: {\n    'a-b': 'x',\n    c: {\n      d: 'y',\n    },\n  },\n`
        )
    );
  });

  it('removes messages', () => {
    expect(
      parseScriptDocument(
        editScriptDocument(NEXT_INTL_SCRIPT, { steps: messages.steps })
      )
    ).toEqual({ steps: messages.steps });
  });

  it('writes texts that need escapes', () => {
    const text = `both ' and " \\ \n \${x} \``;

    for (const source of [
      "export default { a: 'x' };",
      'export default {"a":"x"}',
    ]) {
      expect(
        parseScriptDocument(editScriptDocument(source, { a: text, b: text }))
      ).toEqual({ a: text, b: text });
    }
  });

  it('keeps the messages that are code, next to those it edits', () => {
    const source = `import nav from './nav';\n\nexport default {\n  nav,\n  hero: { title: 'Hi' },\n};\n`;
    const nav = { home: 'Home' };

    expect(
      editScriptDocument(
        source,
        { nav, hero: { title: 'Yo' } },
        { nav, hero: { title: 'Hi' } }
      )
    ).toBe(source.replace('Hi', 'Yo'));
    expect(() =>
      editScriptDocument(
        source,
        { nav: { home: 'Start' }, hero: { title: 'Hi' } },
        { nav, hero: { title: 'Hi' } }
      )
    ).toThrow('`nav` is computed by code');
    expect(() => editScriptDocument(source, { nav: 'x' }, { nav })).toThrow(
      '`nav` is computed by code'
    );
  });
});

describe('createScriptDocument', () => {
  it('exports the messages', () => {
    expect(createScriptDocument({ hero: { title: 'Hi' } }, 'en.ts')).toBe(
      'export default {\n  hero: {\n    title: "Hi",\n  },\n};\n'
    );
    expect(createScriptDocument({}, 'en.cjs')).toBe('module.exports = {};\n');
  });
});
