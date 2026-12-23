import { describe, expect, it } from 'bun:test';
import {
  type ConditionContent,
  cond,
  enu,
  gender,
  html,
  insert,
  nest,
  plural,
  select,
} from '../transpiler';
import { isCompositeMessage } from './compositeMessage';
import {
  findUnsupportedContent,
  getUnescapableSyntax,
} from './unsupportedContent';

const getTypes = (...parameters: Parameters<typeof findUnsupportedContent>) =>
  findUnsupportedContent(...parameters).map(({ path, type }) => [
    path.join('.'),
    type,
  ]);

describe('findUnsupportedContent', () => {
  it('accepts anything in Intlayer content', () => {
    expect(
      findUnsupportedContent({ a: cond({ true: 'Y', false: 'N' }) }, 'intlayer')
    ).toEqual([]);
  });

  it('reports the path of each unsupported field, with a fix', () => {
    const issues = findUnsupportedContent(
      {
        page: { title: 'Ok', status: cond({ true: 'On', false: 'Off' }) },
        list: ['a', nest('other')],
      },
      'icu'
    );

    expect(issues.map(({ path }) => path)).toEqual([
      ['page', 'status'],
      ['list', 1],
    ]);
    expect(issues.every(({ alternative }) => alternative.length > 0)).toBe(
      true
    );
  });

  it('looks inside the cases of a node', () => {
    expect(
      getTypes(
        plural<string | ConditionContent>({
          one: 'One',
          other: cond({ true: 'a', false: 'b' }),
        }),
        'icu'
      )
    ).toEqual([['other', 'condition']]);
  });

  it('refuses branching nodes in PO files, not variables', () => {
    expect(
      getTypes(
        {
          greeting: insert('Hi {{name}}'),
          items: plural({ one: '1', other: 'n' }),
          status: select({ draft: 'Draft', fallback: 'Other' }, 'status'),
        },
        'po'
      )
    ).toEqual([
      ['items', 'plural'],
      ['status', 'select'],
    ]);
  });

  it('applies the choices of vue-i18n', () => {
    expect(
      getTypes(
        {
          valid: plural({ zero: 'none', one: 'one', other: 'many' }),
          tooMany: plural({ one: 'one', few: 'few', other: 'many' }),
          positional: enu({ '0': 'none', '1': 'one', fallback: 'many' }),
          exact: enu({ '2': 'two', fallback: 'many' }),
          gender: gender({ male: 'He', female: 'She', fallback: 'They' }),
        },
        'vue-i18n'
      )
    ).toEqual([
      ['tooMany', 'plural'],
      ['exact', 'enumeration'],
      ['gender', 'gender'],
    ]);
  });

  it('asks ICU for a fallback case', () => {
    expect(
      getTypes(
        {
          withFallback: select({ a: 'A', fallback: 'B' }, 'x'),
          without: select({ a: 'A', b: 'B' } as never, 'x'),
        },
        'icu'
      )
    ).toEqual([['without', 'select']]);
  });

  it('lets i18next nest a message, not a dictionary', () => {
    expect(
      getTypes(
        { message: nest('other', 'title'), whole: nest('other') },
        'i18next'
      )
    ).toEqual([['whole', 'nested']]);
  });

  it('accepts numbers in i18next only', () => {
    expect(getTypes({ count: 3 }, 'i18next')).toEqual([]);
    expect(getTypes({ count: 3 }, 'icu')).toEqual([['count', 'number']]);
  });

  it('checks the tags of a library that parses them', () => {
    const content = { link: html('Read <a href="/x">this</a>') };

    expect(getTypes(content, 'icu', { hasTagSyntax: true })).toEqual([
      ['link', 'html'],
    ]);
    expect(getTypes(content, 'icu', { hasTagSyntax: false })).toEqual([]);
    expect(
      getTypes({ link: html('Read <b>this</b><br/>') }, 'icu', {
        hasTagSyntax: true,
      })
    ).toEqual([]);
  });

  it('refuses a `#` in a plural case when it cannot be quoted', () => {
    const content = plural({ one: '#1 item', other: '#{{count}} items' });

    expect(getTypes(content, 'icu', { canQuoteHash: false })).toEqual([
      ['one', 'text'],
      ['other', 'text'],
    ]);
    expect(getTypes(content, 'icu')).toEqual([]);
  });

  it('accepts text around a branching node in ICU only', () => {
    const content = ['You have ', plural({ one: '1', other: 'n' }), ' left'];

    expect(getTypes(content, 'icu')).toEqual([]);
    expect(getTypes(content, 'vue-i18n')).toEqual([['', 'composite']]);
  });
});

describe('isCompositeMessage', () => {
  const branching = plural({ one: '1', other: 'n' });

  it.each([
    [['Hello ', branching], true],
    [[branching, ' and ', branching], true],
    [['First', insert('Hello {{name}}')], false],
    [['a', 'b', branching], false],
    [[branching], false],
    [['a', { title: 'x' }, branching], false],
  ])('tells whether %j is one message', (items, expected) => {
    expect(isCompositeMessage(items)).toBe(expected);
  });
});

describe('getUnescapableSyntax', () => {
  it('finds what i18next always reads', () => {
    expect(getUnescapableSyntax('Use {{x}} here', 'i18next')).toBe('{{');
    expect(getUnescapableSyntax('See $t(other)', 'i18next')).toBe('$t(');
    expect(getUnescapableSyntax('Plain', 'i18next')).toBeUndefined();
    expect(getUnescapableSyntax('Use {{x}} here', 'icu')).toBeUndefined();
  });
});
