import { describe, expect, it } from 'bun:test';
import {
  enu,
  gender,
  html,
  insert,
  type PluralContentState,
  plural,
  select,
} from '../transpiler';
import {
  i18nextToIntlayerFormatter,
  intlayerToI18nextFormatter,
} from './i18next';
import { icuToIntlayerFormatter, intlayerToICUFormatter } from './ICU';
import {
  intlayerToPortableObjectFormatter,
  portableObjectToIntlayerFormatter,
} from './po';
import {
  parseTaggedMessage,
  resolveMessageNodeToString,
} from './resolveMessage';
import {
  intlayerToVueI18nFormatter,
  vueI18nToIntlayerFormatter,
} from './vue-i18n';

const TEXT_OPTIONS = { shouldEscapeText: true, shouldEscapeTags: true };

const writeICU = (content: unknown): string =>
  intlayerToICUFormatter(content as string, TEXT_OPTIONS) as string;

describe('texts written as ICU messages', () => {
  it.each<[string, unknown]>([
    ['an apostrophe ending a case', plural({ other: "{{count}} users'" })],
    ['an apostrophe before an argument', ["it'", plural({ other: 'x' })]],
    ['two apostrophes', "a''b"],
    ['quoted text', insert("'{{name}}'")],
    ['a tag that is a text', '<b>x</b>'],
    ['a tag that is one', html('<b>#{{name}}</b>')],
    ['a `#` outside a plural', insert("say '#' {{name}}")],
  ])('reads back %s', (_name, content) => {
    expect<unknown>(icuToIntlayerFormatter(writeICU(content))).toEqual(content);
  });

  it('keeps a `#` of a composite plural case as a character', () => {
    const message = writeICU(
      plural({ other: ['Issue # ', gender({ male: 'a', fallback: 'b' })] })
    );

    expect(
      resolveMessageNodeToString(
        icuToIntlayerFormatter(message),
        { count: 3, gender: 'male' },
        'en'
      )
    ).toBe('Issue # a');
  });

  it('skips the undefined cases of a plural', () => {
    const cases = { one: undefined, other: 'b' } as PluralContentState<string>;

    expect(writeICU(plural(cases))).toBe('{count, plural, other {b}}');
  });

  it('displays the same text once read back, whatever its characters', () => {
    const values = { count: 3, n: 2, name: 'Bo', gender: 'male', s: 'a' };
    const tokens = ["'", "''", '#', '<b', '>', '|', ' a ', '\n'].concat([
      '{{count}}',
      '{{name}}',
      '{{n}}',
    ]);
    let seed = 1;

    /** Reproducible pseudo-random integer under `limit`. */
    const getRandom = (limit: number): number => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;

      return (seed >> 8) % limit;
    };
    const createText = () =>
      insert(
        Array.from(
          { length: getRandom(6) + 1 },
          () => tokens[getRandom(tokens.length)]
        ).join('')
      );
    const createContent = (depth: number): unknown => {
      const createChild = () => createContent(depth - 1);

      if (depth === 0) return createText();

      switch (getRandom(5)) {
        case 0:
          return plural({ one: createChild(), other: createChild() });
        case 1:
          return plural({ other: createChild() }, { variable: 'n' });
        case 2:
          return gender({ male: createChild(), fallback: createChild() });
        case 3:
          return select({ a: createChild(), fallback: createChild() }, 's');
        default:
          return [createText(), plural({ other: createChild() }), createText()];
      }
    };

    for (let iteration = 0; iteration < 500; iteration++) {
      const content = createContent(3);
      const readBack = icuToIntlayerFormatter(writeICU(content));

      expect(resolveMessageNodeToString(readBack, values, 'en')).toBe(
        resolveMessageNodeToString(content, values, 'en')
      );
    }
  });
});

describe('ICU syntax', () => {
  it('reads an escaped apostrophe inside a quoted text', () => {
    expect(icuToIntlayerFormatter("'{it''s}' x {name}")).toEqual(
      insert("{it's} x {{name}}")
    );
  });

  it('keeps the text after a stray closing brace', () => {
    expect(icuToIntlayerFormatter('a } b {name}')).toEqual(
      insert('a } b {{name}}')
    );
  });

  it('keeps an `offset:` plural, that no node expresses, as it is', () => {
    const message = '{count, plural, offset:1 one {you} other {you and #}}';

    expect(icuToIntlayerFormatter(message)).toBe(message);
  });
});

describe('vue-i18n syntax', () => {
  it('writes an empty choice', () => {
    expect(
      intlayerToVueI18nFormatter(enu({ '0': 'a', '1': 'b', fallback: '' }))
    ).toBe('a | b | ');
    expect(
      intlayerToVueI18nFormatter(plural({ zero: '', one: 'a', other: 'b' }))
    ).toBe(' | a | b');
  });

  it('reads literals with spaces and escapes, and an unclosed brace', () => {
    expect(vueI18nToIntlayerFormatter("{ '@' }x {'\\''}")).toBe("@x '");
    expect(vueI18nToIntlayerFormatter('open { brace')).toBe('open { brace');
  });
});

describe('i18next syntax', () => {
  it('writes an ordinal enumeration as `selectordinal`', () => {
    const content = icuToIntlayerFormatter(
      '{n, selectordinal, one {#st} other {#th}}'
    );

    expect<unknown>(intlayerToI18nextFormatter({ rank: content })).toEqual({
      rank: '{n, selectordinal, one {#st} other {#th}}',
    });
  });

  it('accepts a variable holding special characters', () => {
    expect(
      intlayerToI18nextFormatter([
        plural({ other: 'x' }, { variable: 'a(' }),
      ] as never)
    ).toEqual(['{a(, plural, other {x}}']);
  });
});

describe('PO syntax', () => {
  it.each<[string, unknown]>([
    ['a plural without `one`', plural({ other: 'x' })],
    ['two equal forms', plural({ one: 'a', few: 'b', other: 'a' })],
    ['a variable in a tag', html('<b>{{name}}</b>')],
    ['a dotted variable', insert('{{user.name}}')],
  ])('reads back %s', (_name, content) => {
    expect<unknown>(
      portableObjectToIntlayerFormatter(
        intlayerToPortableObjectFormatter(content as string)
      )
    ).toEqual(content);
  });

  it('trims the name of a variable', () => {
    expect(intlayerToPortableObjectFormatter(insert('{{ name }}'))).toEqual({
      msgid: '%(name)s',
      msgstr: ['%(name)s'],
    });
  });
});

describe('keys starting with `$`', () => {
  it('escapes them in the content, and restores them in the messages', () => {
    const messages = { $price: 'Price', nested: { $tax: 'Tax' } };
    const content = { $$price: 'Price', nested: { $$tax: 'Tax' } };

    expect(icuToIntlayerFormatter(messages as never)).toEqual(content);
    expect(i18nextToIntlayerFormatter(messages)).toEqual(content as never);
    expect(vueI18nToIntlayerFormatter(messages)).toEqual(content as never);
    expect(intlayerToICUFormatter(content as never)).toEqual(messages);
    expect(intlayerToI18nextFormatter(content as never)).toEqual(messages);
    expect(intlayerToVueI18nFormatter(content as never)).toEqual(messages);
  });
});

describe('long inputs', () => {
  it('stays linear on unclosed syntax', () => {
    const start = performance.now();

    for (const text of [
      '<a'.repeat(20_000),
      `{}<${'a'.repeat(20_000)}`,
      '{{'.repeat(20_000),
      `{{${' '.repeat(3000)}`,
    ]) {
      i18nextToIntlayerFormatter(text);
      icuToIntlayerFormatter(text);
      intlayerToICUFormatter(text);
      intlayerToPortableObjectFormatter(text);
      intlayerToVueI18nFormatter({ $insert: text } as never);
      parseTaggedMessage(text);
    }

    // Took 8 s with the quadratic patterns, under 50 ms without
    expect(performance.now() - start).toBeLessThan(1500);
  });
});
