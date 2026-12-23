import { describe, expect, it } from 'bun:test';
import {
  cond,
  enu,
  gender,
  html,
  insert,
  nest,
  plural,
  select,
  t,
} from '../transpiler';
import {
  CONTENT_SYNTAX_MIGRATION_DOC_URL,
  ContentSyntaxError,
  hasV9ContentNodes,
  v9ToV10Content,
  v10ToV9Content,
  validateContentSyntax,
  withComputedAttributes,
} from './contentSyntax';

/** Content written in the v9 shape, as v9 `t()`, `insert()`… returned it. */
const v9Content = {
  title: { nodeType: 'translation', translation: { en: 'Hi', fr: 'Salut' } },
  greeting: {
    fields: ['name'],
    nodeType: 'insertion',
    insertion: 'Hi {{name}}',
  },
  size: { tags: { b: true }, nodeType: 'html', html: '<b>240</b> px' },
  count: {
    nodeType: 'enumeration',
    enumeration: { '0': 'None', '>5': 'Many', fallback: 'Some' },
  },
  items: {
    variable: 'count',
    nodeType: 'plural',
    plural: { one: '{{count}} item', other: '{{count}} items' },
  },
  copied: {
    nodeType: 'condition',
    condition: { true: 'Copied', false: 'Copy' },
  },
  role: {
    variable: 'role',
    nodeType: 'select',
    select: { admin: 'Manage', fallback: 'View' },
  },
  reply: {
    nodeType: 'gender',
    gender: { male: 'He', female: 'She', fallback: 'They' },
  },
  footer: {
    nodeType: 'nested',
    nested: { dictionaryKey: 'footer', path: 'links' },
  },
  header: { nodeType: 'nested', nested: { dictionaryKey: 'header' } },
};

/** The same content, as the v10 functions return it. */
const v10Content = {
  title: t({ en: 'Hi', fr: 'Salut' }),
  greeting: insert('Hi {{name}}'),
  size: html('<b>240</b> px'),
  count: enu({ '0': 'None', '>5': 'Many', fallback: 'Some' }),
  items: plural(
    { one: '{{count}} item', other: '{{count}} items' },
    { variable: 'count' }
  ),
  copied: cond({ true: 'Copied', false: 'Copy' }),
  role: select({ admin: 'Manage', fallback: 'View' }, 'role'),
  reply: gender({ male: 'He', female: 'She', fallback: 'They' }),
  footer: nest('footer' as never, 'links' as never),
  header: nest('header' as never),
};

describe('v9ToV10Content', () => {
  it('converts each node to what its v10 function returns', () => {
    expect(v9ToV10Content(v9Content)).toEqual(v10Content);
  });

  it('writes the `$` keys and prefixed attributes', () => {
    expect(
      v9ToV10Content({
        items: v9Content.items,
        footer: v9Content.footer,
      })
    ).toEqual({
      items: {
        $plural: { one: '{{count}} item', other: '{{count}} items' },
        $variable: 'count',
      },
      footer: { $nest: 'footer', $path: 'links' },
    });
  });

  it('converts nodes nested in nodes and arrays', () => {
    expect(
      v9ToV10Content({
        greeting: {
          nodeType: 'translation',
          translation: {
            en: { nodeType: 'insertion', insertion: 'Hi {{name}}' },
          },
        },
        list: [{ nodeType: 'translation', translation: { en: 'One' } }],
      })
    ).toEqual({
      greeting: { $t: { en: { $insert: 'Hi {{name}}' } } },
      list: [{ $t: { en: 'One' } }],
    });
  });

  it('leaves out the computed attributes when asked', () => {
    expect(
      v9ToV10Content(
        { greeting: v9Content.greeting, size: v9Content.size },
        { omitComputedAttributes: true }
      )
    ).toEqual({
      greeting: { $insert: 'Hi {{name}}' },
      size: { $html: '<b>240</b> px' },
    });
  });

  it('escapes the fields that start with `$`', () => {
    expect(v9ToV10Content({ $price: { $currency: 'EUR' } })).toEqual({
      $$price: { $$currency: 'EUR' },
    });
  });

  it('keeps a content already converted unchanged', () => {
    const converted = v9ToV10Content(v9Content);

    expect(v9ToV10Content(converted)).toEqual(converted);
    expect(v9ToV10Content({ $$price: '10' })).toEqual({ $$price: '10' });
  });

  it('converts the v9 nodes held by a v10 node', () => {
    expect(
      v9ToV10Content({
        greeting: {
          $t: { en: { nodeType: 'insertion', insertion: 'Hi {{name}}' } },
        },
      })
    ).toEqual({ greeting: { $t: { en: { $insert: 'Hi {{name}}' } } } });
  });

  it.each([
    [
      { title: { nodeType: 'translations', translations: {} } },
      'Unknown node type "translations"',
      'content.title',
    ],
    [
      { title: { nodeType: 'translation' } },
      'has no "translation" value',
      'content.title',
    ],
    [
      { title: { nodeType: 'translation', translation: {}, variable: 'n' } },
      '"variable" is not an attribute of the "translation" node',
      'content.title',
    ],
    [
      { list: [{ nodeType: 'nested', nested: { path: 'a' } }] },
      'expects a "dictionaryKey" string',
      'content.list[0]',
    ],
  ])('refuses %j', (content, message, path) => {
    let caughtError: unknown;

    try {
      v9ToV10Content(content);
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).toBeInstanceOf(ContentSyntaxError);
    expect((caughtError as ContentSyntaxError).message).toContain(message);
    expect((caughtError as ContentSyntaxError).path).toBe(path);
  });

  it('reports the errors to onError and converts the rest', () => {
    const errors: ContentSyntaxError[] = [];

    const content = v9ToV10Content(
      {
        title: { nodeType: 'unknown', unknown: 'Hi' },
        body: { nodeType: 'translation', translation: { en: 'B' }, extra: 1 },
        greeting: { nodeType: 'insertion', insertion: 'Hi' },
      },
      { onError: (error) => errors.push(error) }
    );

    expect(errors.map(({ path }) => path)).toEqual([
      'content.title',
      'content.body',
    ]);
    expect(content).toEqual({
      title: { nodeType: 'unknown', unknown: 'Hi' },
      body: { $t: { en: 'B' } },
      greeting: { $insert: 'Hi' },
    });
  });
});

describe('v10ToV9Content', () => {
  it('converts each node to the v9 shape', () => {
    expect(v10ToV9Content(v10Content)).toEqual(v9Content);
  });

  it('restores the fields that start with `$`', () => {
    expect(v10ToV9Content({ $$price: '10' })).toEqual({ $price: '10' });
  });

  it('leaves out the computed attributes when asked', () => {
    expect(
      v10ToV9Content(
        { greeting: insert('Hi {{name}}') },
        { omitComputedAttributes: true }
      )
    ).toEqual({
      greeting: { nodeType: 'insertion', insertion: 'Hi {{name}}' },
    });
  });

  it('gives back the v10 content through v9ToV10Content', () => {
    const content = {
      ...v10Content,
      nested: t({ en: insert('Hi {{name}}'), fr: insert('Salut {{name}}') }),
      $$price: '10',
    };

    expect(v9ToV10Content(v10ToV9Content(content))).toEqual(content);
  });
});

describe('hasV9ContentNodes', () => {
  it('finds a v9 node at any depth', () => {
    expect(hasV9ContentNodes(v9Content)).toBe(true);
    expect(
      hasV9ContentNodes({
        a: [{ b: { $t: { en: { nodeType: 'insertion', insertion: 'x' } } } }],
      })
    ).toBe(true);
  });

  it('ignores v10 content and unknown node types', () => {
    expect(hasV9ContentNodes(v10Content)).toBe(false);
    expect(hasV9ContentNodes({ nodeType: 'custom' })).toBe(false);
    expect(hasV9ContentNodes('nodeType')).toBe(false);
  });
});

describe('validateContentSyntax', () => {
  it('accepts the content the node functions return', () => {
    expect(validateContentSyntax(v10Content)).toEqual([]);
    expect(
      validateContentSyntax({
        greeting: t({ en: insert('Hi {{name}}') }),
        $$price: '10',
      })
    ).toEqual([]);
  });

  it.each([
    [{ title: { $tt: 'Hi' } }, 'Unknown key "$tt"', 'content.title'],
    [
      { title: { $t: { en: 'Hi' }, subtitle: 'Sub' } },
      '"subtitle" is not an attribute of "$t"',
      'content.title',
    ],
    [
      { title: { $t: { en: 'Hi' }, $md: '# Hi' } },
      'cannot share an object',
      'content.title',
    ],
    [
      { items: { $variable: 'count' } },
      'needs its node beside it',
      'content.items',
    ],
    [
      { title: { $t: { en: 'Hi' }, $variable: 'count' } },
      '"$variable" is not an attribute of "$t"',
      'content.title',
    ],
    [{ footer: { $nest: { key: 'f' } } }, 'expects a string', 'content.footer'],
    [{ title: { $t: 'Hi' } }, 'expects an object of cases', 'content.title'],
    [
      { list: [{ $insert: 3 }] },
      'expects a string or a node',
      'content.list[0]',
    ],
    [
      { items: { $plural: { other: 'x' }, $variable: 1 } },
      '"$variable" expects a string',
      'content.items',
    ],
    [
      { title: { $t: { en: { nodeType: 'insertion', insertion: 'x' } } } },
      'npx intlayer upgrade',
      'content.title.$t.en',
    ],
  ])('refuses %j', (content, message, path) => {
    let caughtError: unknown;

    try {
      validateContentSyntax(content);
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).toBeInstanceOf(ContentSyntaxError);
    expect((caughtError as ContentSyntaxError).message).toContain(message);
    expect((caughtError as ContentSyntaxError).path).toBe(path);
  });

  it('links the v9 error to the migration doc', () => {
    const [error] = validateContentSyntax(
      { title: { nodeType: 'translation', translation: {} } },
      { onError: () => {} }
    );

    expect(error?.message).toContain(CONTENT_SYNTAX_MIGRATION_DOC_URL);
  });

  it('reports every error to onError', () => {
    const errors: ContentSyntaxError[] = [];

    const returnedErrors = validateContentSyntax(
      {
        title: { $tt: 'Hi' },
        body: { $t: { en: 'Body' }, extra: 'x' },
        greeting: { $insert: 'Hi {{name}}' },
      },
      { onError: (error) => errors.push(error) }
    );

    expect(errors.map(({ path }) => path)).toEqual([
      'content.title',
      'content.body',
    ]);
    expect(returnedErrors).toEqual(errors);
  });
});

describe('withComputedAttributes', () => {
  it('computes the attributes a JSON declaration leaves out', () => {
    expect(
      withComputedAttributes({
        greeting: { $insert: 'Hi {{name}}' },
        size: { $html: '<b>240</b> px' },
        title: { $t: { en: 'Hi' } },
      })
    ).toEqual({
      greeting: insert('Hi {{name}}'),
      size: html('<b>240</b> px'),
      title: t({ en: 'Hi' }),
    });
  });

  it('reads the fields of an insertion through the nodes it wraps', () => {
    const content = withComputedAttributes({
      greeting: {
        $insert: { $t: { en: 'Hi {{name}}', fr: 'Salut {{name}}' } },
      },
    });

    expect(content.greeting).toHaveProperty('$fields', ['name']);
  });
});
