import { describe, expect, it } from 'bun:test';
import { transformSync } from '@babel/core';
import {
  buildNestedRenameMapFromContent,
  buildNestedRenameMapFromDictionary,
  generateShortFieldName,
  getNestedRenameEntryAtPath,
  makeFieldRenameBabelPlugin,
  serializeFieldRenameMap,
} from './babel-plugin-intlayer-field-rename';
import {
  createPruneContext,
  type PruneContext,
} from './babel-plugin-intlayer-usage-analyzer';
import { BABEL_PARSER_OPTIONS } from './transformers';

// ── Helpers ────────────────────────────────────────────────────────────────────

const makeContext = (
  fieldRenameMap: PruneContext['dictionaryKeyToFieldRenameMap']
): PruneContext => {
  const ctx = createPruneContext();
  ctx.dictionaryKeyToFieldRenameMap = fieldRenameMap;
  return ctx;
};

const rename = (
  code: string,
  pruneContext: PruneContext,
  filePath = '/app/src/Component.tsx'
): string | null => {
  const result = transformSync(code, {
    filename: filePath,
    plugins: [makeFieldRenameBabelPlugin(pruneContext)],
    parserOpts: BABEL_PARSER_OPTIONS,
    babelrc: false,
    configFile: false,
  });
  return result?.code ?? null;
};

// ── generateShortFieldName ────────────────────────────────────────────────────

describe('generateShortFieldName', () => {
  it('generates single-letter names for 0-25', () => {
    expect(generateShortFieldName(0)).toBe('a');
    expect(generateShortFieldName(1)).toBe('b');
    expect(generateShortFieldName(25)).toBe('z');
  });

  it('generates two-letter names for 26+', () => {
    expect(generateShortFieldName(26)).toBe('aa');
    expect(generateShortFieldName(27)).toBe('ab');
    expect(generateShortFieldName(51)).toBe('az');
    expect(generateShortFieldName(52)).toBe('ba');
  });

  it('throws a RangeError for negative or non-integer indices', () => {
    expect(() => generateShortFieldName(-1)).toThrow(RangeError);
    expect(() => generateShortFieldName(1.5)).toThrow(RangeError);
  });
});

// ── buildNestedRenameMapFromContent ───────────────────────────────────────────

describe('buildNestedRenameMapFromContent', () => {
  it('builds a flat rename map for a plain object', () => {
    const content = { title: 'Hello', description: 'World' };
    const map = buildNestedRenameMapFromContent(content);

    // Keys are sorted alphabetically: description → 'a', title → 'b'
    expect(map.get('description')?.shortName).toBe('a');
    expect(map.get('title')?.shortName).toBe('b');
  });

  it('includes ALL fields — not just a filtered subset', () => {
    // Previously a usedFieldFilter parameter allowed filtering to a subset.
    // Now ALL fields are always included so the JSON rename and source-code
    // rename stay consistent regardless of which fields are consumed or pruned.
    const content = { title: 'Hello', description: 'World', unused: 'X' };
    const map = buildNestedRenameMapFromContent(content);

    // All three keys appear (sorted): description → 'a', title → 'b', unused → 'c'
    expect(map.has('title')).toBe(true);
    expect(map.has('description')).toBe(true);
    expect(map.has('unused')).toBe(true);
    expect(map.get('description')?.shortName).toBe('a');
    expect(map.get('title')?.shortName).toBe('b');
    expect(map.get('unused')?.shortName).toBe('c');
  });

  it('descends into translation nodes', () => {
    const content = {
      $t: {
        en: { title: 'Hello', body: 'Text' },
        fr: { title: 'Bonjour', body: 'Texte' },
      },
    };
    const map = buildNestedRenameMapFromContent(content);

    // body → 'a', title → 'b' (sorted)
    expect(map.get('body')?.shortName).toBe('a');
    expect(map.get('title')?.shortName).toBe('b');
  });

  it('returns an empty map for primitives', () => {
    expect(buildNestedRenameMapFromContent('string')).toEqual(new Map());
    expect(buildNestedRenameMapFromContent(42)).toEqual(new Map());
    expect(buildNestedRenameMapFromContent(null)).toEqual(new Map());
  });

  it('returns an empty map for arrays', () => {
    // Arrays are treated as leaves.  Element fields are not traversed because
    // they may be accessed via .map()/.filter() callbacks which the
    // source-code rename walk cannot enter — renaming them in the JSON without
    // also renaming the callback parameter would cause runtime mismatches.
    expect(buildNestedRenameMapFromContent([1, 2, 3])).toEqual(new Map());
    expect(buildNestedRenameMapFromContent([{ sub: 'x' }])).toEqual(new Map());
  });

  it('array fields at object level get a rename entry with empty children', () => {
    // An array that is a VALUE of a plain-object key gets a short name for the
    // key itself, but the children map (element structure) stays empty.
    const content = {
      items: [{ label: 'A', value: 'B' }],
      title: 'Hello',
    };
    const map = buildNestedRenameMapFromContent(content);

    // Sorted top-level keys: items → 'a', title → 'b'
    expect(map.get('items')?.shortName).toBe('a');
    expect(map.get('title')?.shortName).toBe('b');

    // items children are empty — element fields are NOT traversed
    const itemsChildren = map.get('items')!.children;
    expect(itemsChildren.size).toBe(0);
  });

  it('returns an empty map for non-translation runtime nodes', () => {
    const content = { $enu: { '1': { title: 'One' } } };
    expect(buildNestedRenameMapFromContent(content)).toEqual(new Map());
  });

  it('treats enumeration nodes as leaves — inner values are not traversed', () => {
    // Enumeration values are resolved at runtime through a call
    // (`content.myEnum(count)`) that the source-code rename walk cannot
    // traverse, and the JSON renamers only descend into translation nodes.
    // Building children for enumeration values would desynchronise the two
    // sides, so enumeration nodes must yield an empty map.
    const content = {
      $enu: {
        '1': { title: 'One item' },
        '>1': { title: 'Many items' },
      },
    };
    expect(buildNestedRenameMapFromContent(content).size).toBe(0);
  });

  it('treats any object holding a node key as a runtime node', () => {
    // Attributes (`$variable`) are never renamed, nor the cases of the node.
    const content = { $plural: { other: { title: 'Items' } }, $variable: 'n' };
    expect(buildNestedRenameMapFromContent(content).size).toBe(0);
  });

  it('never renames `$` keys of a record, escaped fields included', () => {
    const map = buildNestedRenameMapFromContent({
      $$price: { amount: '10' },
      title: 'Hello',
    });

    expect(map.has('$$price')).toBe(false);
    expect(map.has('$price')).toBe(false);
    expect(map.get('title')?.shortName).toBe('a');
  });
});

// ── buildNestedRenameMapFromDictionary ────────────────────────────────────────

describe('buildNestedRenameMapFromDictionary', () => {
  const translation = (value: Record<string, unknown>) => ({
    $t: { en: value },
  });

  it('builds the map of a plain dictionary from its content', () => {
    const renameMap = buildNestedRenameMapFromDictionary({
      key: 'home',
      content: translation({ title: 'Title', description: 'Description' }),
    });

    expect(renameMap?.get('description')?.shortName).toBe('a');
    expect(renameMap?.get('title')?.shortName).toBe('b');
  });

  it('covers the fields of every entry of a variant group', () => {
    const renameMap = buildNestedRenameMapFromDictionary({
      key: 'hero',
      qualifierTypes: ['variant'],
      content: {
        default: translation({ headline: 'Default', cta: 'Start' }),
        promo: translation({ headline: 'Promo', badge: { label: 'New' } }),
      },
    });

    // Never the entry ids, which a read never exposes
    expect(renameMap?.has('default')).toBe(false);
    expect(renameMap?.has('promo')).toBe(false);

    // Sorted union of the entry fields: badge → a, cta → b, headline → c
    expect(renameMap?.get('badge')?.shortName).toBe('a');
    expect(renameMap?.get('badge')?.children.get('label')?.shortName).toBe('a');
    expect(renameMap?.get('cta')?.shortName).toBe('b');
    expect(renameMap?.get('headline')?.shortName).toBe('c');
  });

  it('keeps the field names of a collection, read as an array', () => {
    expect(
      buildNestedRenameMapFromDictionary({
        key: 'faq',
        qualifierTypes: ['item'],
        content: { '1': translation({ question: 'Q1' }) },
      })
    ).toBeNull();

    expect(
      buildNestedRenameMapFromDictionary({
        key: 'faq',
        qualifierTypes: ['variant', 'item'],
        content: { 'promo~1': translation({ question: 'Q1' }) },
      })
    ).toBeNull();
  });

  it('returns null without content', () => {
    expect(buildNestedRenameMapFromDictionary(null)).toBeNull();
    expect(buildNestedRenameMapFromDictionary({ key: 'empty' })).toBeNull();
  });
});

// ── getNestedRenameEntryAtPath ────────────────────────────────────────────────

describe('getNestedRenameEntryAtPath', () => {
  const renameMap = buildNestedRenameMapFromContent({
    // sorted: footer → 'a', sections → 'b'
    footer: 'leaf',
    sections: {
      // sorted inside: hero → 'a'
      hero: { subtitle: 'World', title: 'Hello' },
    },
  });

  it('resolves a single-segment path', () => {
    expect(getNestedRenameEntryAtPath(renameMap, ['footer'])?.shortName).toBe(
      'a'
    );
  });

  it('resolves a multi-segment path', () => {
    const entry = getNestedRenameEntryAtPath(renameMap, ['sections', 'hero']);
    expect(entry?.shortName).toBe('a');
    expect(entry?.children.get('title')?.shortName).toBe('b');
  });

  it('returns undefined for unknown segments and empty paths', () => {
    expect(getNestedRenameEntryAtPath(renameMap, ['missing'])).toBeUndefined();
    expect(
      getNestedRenameEntryAtPath(renameMap, ['footer', 'tooDeep'])
    ).toBeUndefined();
    expect(getNestedRenameEntryAtPath(renameMap, [])).toBeUndefined();
  });
});

// ── makeFieldRenameBabelPlugin ────────────────────────────────────────────────

describe('makeFieldRenameBabelPlugin', () => {
  const buildSimpleRenameMap =
    (): PruneContext['dictionaryKeyToFieldRenameMap'] => {
      const fieldRenameMap = buildNestedRenameMapFromContent({
        description: 'x',
        title: 'y',
      });
      // description → 'a', title → 'b'
      return new Map([['homepage', fieldRenameMap]]);
    };

  describe('vanilla chainable .onChange() subscription', () => {
    it('renames accesses on the callback parameter', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'vanilla-intlayer';
        useIntlayer('homepage').onChange((content) => {
          el.textContent = String(content.title);
        });
      `;
      const output = rename(code, ctx, '/app/src/main.ts');
      expect(output).toContain('content.b');
      expect(output).not.toContain('content.title');
      // `onChange` is a runtime method, never a renamable content field.
      expect(output).toContain('.onChange(');
    });

    it('renames a destructured callback parameter', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'vanilla-intlayer';
        useIntlayer('homepage').onChange(({ title, description }) => {
          render(title, description);
        });
      `;
      const output = rename(code, ctx, '/app/src/main.ts');
      expect(output).toContain('b: title');
      expect(output).toContain('a: description');
    });

    it('renames accesses on the value the chained call returns', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'vanilla-intlayer';
        const content = useIntlayer('homepage').onChange((c) => render(c.title));
        el.textContent = String(content.description);
      `;
      const output = rename(code, ctx, '/app/src/main.ts');
      expect(output).toContain('c.b');
      expect(output).toContain('content.a');
    });

    it('renames when onChange is called on a plain variable binding', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'vanilla-intlayer';
        const content = useIntlayer('homepage');
        content.onChange((c) => render(c.title));
        el.textContent = String(content.description);
      `;
      const output = rename(code, ctx, '/app/src/main.ts');
      expect(output).toContain('c.b');
      expect(output).toContain('content.a');
      expect(output).toContain('content.onChange(');
    });
  });

  describe('lit chainable .observe(host) binding', () => {
    it('keeps .observe() and renames the content it returns', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'lit-intlayer';
        const render = (host) => {
          const content = useIntlayer('homepage').observe(host);
          return content.title;
        };
      `;
      const output = rename(code, ctx, '/app/src/render.ts');
      expect(output).toContain('.observe(host)');
      expect(output).toContain('content.b');
      expect(output).not.toContain('content.title');
    });
  });

  describe('destructuring pattern', () => {
    it('renames shorthand destructuring { title } → { b: title }', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const { title, description } = useIntlayer('homepage');
      `;
      const output = rename(code, ctx);
      expect(output).toContain('b: title');
      expect(output).toContain('a: description');
      // Original names (as values) must still be present
      expect(output).toContain('title');
      expect(output).toContain('description');
    });

    it('renames keyed destructuring { title: t } → { b: t }', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const { title: t } = useIntlayer('homepage');
      `;
      const output = rename(code, ctx);
      expect(output).toContain('b: t');
    });
  });

  describe('direct member access', () => {
    it('renames useIntlayer().title → useIntlayer().b', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const t = useIntlayer('homepage').title;
      `;
      const output = rename(code, ctx);
      expect(output).toContain('.b');
      expect(output).not.toMatch(/\.title\b/);
    });

    it('renames optional chaining useIntlayer()?.title → useIntlayer()?.b', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const t = useIntlayer('homepage')?.title;
      `;
      const output = rename(code, ctx);
      expect(output).toContain('?.b');
    });
  });

  describe('plain variable binding', () => {
    it('renames member accesses on the bound variable', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('homepage');
        console.log(content.title);
      `;
      const output = rename(code, ctx);
      expect(output).toContain('content.b');
      expect(output).not.toMatch(/content\.title\b/);
    });
  });

  describe('awaited async getter', () => {
    it('renames fields destructured from the awaited result', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { getIntlayer } from 'intlayer';
        export const load = async (locale) => {
          const { title, description } = await getIntlayer('homepage', locale);
          return [title, description];
        };
      `;
      const output = rename(code, ctx);
      expect(output).toContain('b: title');
      expect(output).toContain('a: description');
    });

    it('renames member accesses on the awaited result', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { getIntlayer } from 'intlayer';
        export const load = async (locale) =>
          (await getIntlayer('homepage', locale)).title;
      `;
      const output = rename(code, ctx);
      expect(output).toContain('.b');
      expect(output).not.toMatch(/\.title\b/);
    });

    it('renames member accesses on the awaited binding', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { getIntlayer } from 'intlayer';
        export const load = async (locale) => {
          const content = await getIntlayer('homepage', locale);
          return content.title;
        };
      `;
      const output = rename(code, ctx);
      expect(output).toContain('content.b');
      expect(output).not.toMatch(/content\.title\b/);
    });
  });

  describe('Promise.all destructuring', () => {
    it('renames the element bound to each getIntlayer call', () => {
      const ctx = makeContext(
        new Map([
          ...buildSimpleRenameMap(),
          [
            'product',
            // sorted: audienceType → 'a', description → 'b'
            buildNestedRenameMapFromContent({
              audienceType: 'x',
              description: 'y',
            }),
          ],
        ])
      );
      const code = `
        import { getIntlayer } from 'intlayer';
        export const load = async (locale) => {
          const [data, content, { description }] = await Promise.all([
            fetchData(),
            getIntlayer('homepage', locale),
            getIntlayer('product', locale),
          ]);
          return [data, content.title, description];
        };
      `;
      const output = rename(code, ctx);
      expect(output).toContain('content.b');
      expect(output).toContain('b: description');
      expect(output).not.toMatch(/content\.title\b/);
    });
  });

  describe('TypeScript casts and aliases', () => {
    const nestedRenameMap = () =>
      new Map([
        [
          'pricing',
          // table → 'a' (children: file → 'a', title → 'b')
          buildNestedRenameMapFromContent({ table: { file: 'F', title: 'T' } }),
        ],
      ]);

    it('renames through a cast on the call and a secondary destructuring', () => {
      const ctx = makeContext(nestedRenameMap());
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const Table = () => {
          const { table } = useIntlayer('pricing') as any;
          const { title } = table;
          return title;
        };
      `;
      const output = rename(code, ctx);
      expect(output).toContain('a: table');
      expect(output).toContain('b: title');
    });

    it('renames through a cast inside a member chain', () => {
      const ctx = makeContext(nestedRenameMap());
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const Table = () => {
          const content = useIntlayer('pricing');
          return (content.table as any).title;
        };
      `;
      const output = rename(code, ctx);
      expect(output).toContain('(content.a as any).b');
    });

    it('renames accesses made through a const alias', () => {
      const ctx = makeContext(nestedRenameMap());
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const Table = () => {
          const content = useIntlayer('pricing');
          const table = content?.table;
          if (!table) return null;
          return table.file;
        };
      `;
      const output = rename(code, ctx);
      expect(output).toContain('content?.a');
      expect(output).toContain('table.a');
      expect(output).not.toMatch(/table\.file\b/);
    });
  });

  describe('callbacks outlined by React Compiler', () => {
    const makeOutlinedContext = (): PruneContext =>
      makeContext(
        new Map([
          [
            'filters',
            buildNestedRenameMapFromContent({
              categories: 'Categories',
              labels: { proofreader: 'Proofreader', title: 'Title' },
            }),
          ],
        ])
      );

    it('renames accesses made through the parameter receiving the content', () => {
      const result = rename(
        `import { useIntlayer } from 'react-intlayer';
         const Filters = ({ selected }) => {
           const content = useIntlayer('filters');
           return categories.map(_temp(selected, content));
         };
         function _temp(selected, content) {
           return (id) => [selected, content.labels[id], content.labels.title];
         }`,
        makeOutlinedContext()
      );

      expect(result).toContain('content.b[id], content.b.b]');
      expect(result).not.toContain('labels');
    });

    it('renames accesses made through a parameter receiving a nested field', () => {
      const result = rename(
        `import { useIntlayer } from 'react-intlayer';
         const Filters = () => {
           const { labels } = useIntlayer('filters');
           return categories.map(_temp(labels));
         };
         function _temp(labels) {
           return () => _temp2(labels);
         }
         function _temp2(labels) {
           return labels.title;
         }`,
        makeOutlinedContext()
      );

      expect(result).toContain('return labels.b;');
    });

    it('renames once a function called several times', () => {
      // `a` is both a field and the alias of another one
      const result = rename(
        `import { useIntlayer } from 'react-intlayer';
         const Filters = () => {
           const content = useIntlayer('filters');
           return [_temp(content), _temp(content)];
         };
         function _temp(content) {
           return () => content.Z;
         }`,
        makeContext(
          new Map([
            ['filters', buildNestedRenameMapFromContent({ Z: 'Z', a: 'A' })],
          ])
        )
      );

      expect(result).toContain('=> content.a;');
    });

    it('leaves the other parameters untouched', () => {
      const result = rename(
        `import { useIntlayer } from 'react-intlayer';
         const Filters = ({ value }) => {
           const content = useIntlayer('filters');
           return categories.map(_temp(value, content));
         };
         function _temp(value, content) {
           return () => [value.categories, content.categories];
         }`,
        makeOutlinedContext()
      );

      expect(result).toContain('[value.categories, content.a]');
    });
  });

  describe('no-op cases', () => {
    it('leaves code unchanged when no rename map entry exists for the key', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const { title } = useIntlayer('other-key');
      `;
      const output = rename(code, ctx);
      // 'other-key' has no rename entry — title must remain
      expect(output).toContain('title');
    });

    it('leaves code unchanged when no rename map is populated at all', () => {
      const ctx = createPruneContext(); // empty rename map
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const { title } = useIntlayer('homepage');
      `;
      const output = rename(code, ctx);
      expect(output).toContain('title');
    });
  });

  describe('aliased imports', () => {
    it('renames fields accessed via aliased caller', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer as t } from 'react-intlayer';
        const { title } = t('homepage');
      `;
      const output = rename(code, ctx);
      expect(output).toContain('b: title');
    });
  });

  describe('deep / nested rename', () => {
    it('renames two levels deep via plain variable binding', () => {
      // content.header.subField — header has nested children
      const fieldRenameMap = buildNestedRenameMapFromContent({
        // sorted: footer → 'a', header → 'b'
        footer: 'leaf',
        header: { subField: 'value' },
      });
      // header.children: subField → 'a'
      const ctx = makeContext(new Map([['page', fieldRenameMap]]));
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('page');
        console.log(content.header.subField);
      `;
      const output = rename(code, ctx);
      // header → 'b', subField inside header → 'a'
      expect(output).toContain('content.b.a');
      expect(output).not.toMatch(/content\.header\b/);
      expect(output).not.toMatch(/\.subField\b/);
    });

    it('passes through array index; field names after the index are unchanged (empty children)', () => {
      // content.items[0].label — items is an array; its element fields are NOT
      // in the children map (arrays are treated as leaves), so the array key
      // itself gets renamed but sub-fields stay as-is.  This is intentional: if
      // element fields were renamed in the JSON they must also be renamed in
      // every callback that receives an element, which the rename walk cannot do.
      const fieldRenameMap = buildNestedRenameMapFromContent({
        // sorted: items → 'a', title → 'b'
        items: [{ label: 'A', value: 'B' }],
        title: 'Hello',
      });
      const ctx = makeContext(new Map([['list', fieldRenameMap]]));
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('list');
        const x = content.items[0].label;
        const y = content.items[1].value;
      `;
      const output = rename(code, ctx);
      // items → 'a' (the key is renamed)
      expect(output).not.toMatch(/\.items\b/);
      // [0]/[1] pass-through; element fields stay unchanged (children map is empty)
      expect(output).toContain('content.a[0].label');
      expect(output).toContain('content.a[1].value');
    });

    it('renames fields inside a nested object up to (but not inside) an array', () => {
      // header.items[0].subField — header and items are renamed; subField is
      // inside an array element and therefore left unchanged.
      const fieldRenameMap = buildNestedRenameMapFromContent({
        // sorted: header → 'a'
        header: {
          // sorted inside header: items → 'a', title → 'b'
          items: [{ subField: 'x' }],
          title: 'T',
        },
      });
      const ctx = makeContext(new Map([['deep', fieldRenameMap]]));
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('deep');
        const x = content.header.items[0].subField;
      `;
      const output = rename(code, ctx);
      // header → 'a', items → 'a'; [0] transparent; subField unchanged
      expect(output).toContain('content.a.a[0].subField');
      expect(output).not.toMatch(/\.header\b/);
      expect(output).not.toMatch(/\.items\b/);
    });

    it('renames fields inside secondary destructuring of a destructured variable', () => {
      // Mirrors the real-world WebhookModal.tsx pattern:
      //   const { webhooksSection } = useIntlayer('build-settings');
      //   const { modal, validationErrors } = webhooksSection;
      //   validationErrors.invalidUrl.value
      const fieldRenameMap = buildNestedRenameMapFromContent({
        // top-level sorted: webhooksSection → 'a'
        webhooksSection: {
          // sorted inside: modal → 'a', validationErrors → 'b'
          modal: { titleAdd: 'Add', titleEdit: 'Edit' },
          validationErrors: {
            // sorted inside: invalidUrl → 'a', nameRequired → 'b'
            invalidUrl: 'Invalid URL',
            nameRequired: 'Name is required',
          },
        },
      });
      const ctx = makeContext(new Map([['build-settings', fieldRenameMap]]));
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const { webhooksSection } = useIntlayer('build-settings');
        const { modal, validationErrors } = webhooksSection;
        console.log(validationErrors.invalidUrl.value);
        console.log(modal.titleAdd.value);
      `;
      const output = rename(code, ctx);
      // Top level: webhooksSection → 'a'
      expect(output).toContain('a: webhooksSection');
      // Secondary destructuring keys renamed
      expect(output).toContain('a: modal');
      expect(output).toContain('b: validationErrors');
      // Member accesses on secondary-destructured vars renamed
      expect(output).toContain('validationErrors.a'); // invalidUrl → 'a'
      expect(output).toContain('modal.a'); // titleAdd → 'a'
      // Original field names must not appear as property accesses
      expect(output).not.toMatch(/validationErrors\.invalidUrl\b/);
      expect(output).not.toMatch(/modal\.titleAdd\b/);
    });

    it('renames fields accessed via signal accessor: content().title → content().b', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const t = content().title;
        const d = content().description;
      `;
      const output = rename(code, ctx);
      expect(output).toContain('content().b');
      expect(output).toContain('content().a');
      expect(output).not.toMatch(/content\(\)\.title\b/);
      expect(output).not.toMatch(/content\(\)\.description\b/);
    });

    it('renames fields read through a module-scope accessor', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { getIntlayer } from 'intlayer';
        const content = () => getIntlayer('homepage');
        const LABELS = { get title() { return content().title; } };
      `;
      const output = rename(code, ctx);
      expect(output).toContain('content().b');
      expect(output).not.toMatch(/content\(\)\.title\b/);
    });

    it('renames fields accessed via new proxy API: content.title → content.b', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const t = content.title;
        const d = content.description;
      `;
      const output = rename(code, ctx);
      expect(output).toContain('content.b');
      expect(output).toContain('content.a');
      expect(output).not.toMatch(/content\.title\b/);
      expect(output).not.toMatch(/content\.description\b/);
    });

    it('renames destructured fields from signal call: const { title } = content()', () => {
      const ctx = makeContext(buildSimpleRenameMap());
      const code = `
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const { title } = content();
      `;
      const output = rename(code, ctx);
      expect(output).toContain('b: title');
    });

    it('renames inside nested destructuring patterns', () => {
      // const { hero: { title } } = useIntlayer('home')
      //   → const { a: { b: title } } = useIntlayer('home')
      const fieldRenameMap = buildNestedRenameMapFromContent({
        // top-level: hero → 'a'; inside hero: subtitle → 'a', title → 'b'
        hero: { subtitle: 'World', title: 'Hello' },
      });
      const ctx = makeContext(new Map([['home', fieldRenameMap]]));
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const { hero: { title } } = useIntlayer('home');
      `;
      const output = rename(code, ctx);
      expect(output).toContain('b: title');
      expect(output).not.toMatch(/\bhero\b/);
    });

    it('renames past a destructuring default value', () => {
      // const { hero = {} } = useIntlayer('home'); hero.title
      //   → const { a: hero = {} } = useIntlayer('home'); hero.b
      const fieldRenameMap = buildNestedRenameMapFromContent({
        hero: { subtitle: 'World', title: 'Hello' },
      });
      const ctx = makeContext(new Map([['home', fieldRenameMap]]));
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const { hero = {} } = useIntlayer('home');
        console.log(hero.title);
      `;
      const output = rename(code, ctx);
      expect(output).toContain('a: hero');
      expect(output).toContain('hero.b');
      expect(output).not.toMatch(/hero\.title\b/);
    });

    it('renames computed string-literal destructuring keys in place', () => {
      // const { ['hero']: h } = useIntlayer('home')
      //   → const { ['a']: h } = useIntlayer('home')
      const fieldRenameMap = buildNestedRenameMapFromContent({
        hero: { subtitle: 'World', title: 'Hello' },
      });
      const ctx = makeContext(new Map([['home', fieldRenameMap]]));
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const { ['hero']: h } = useIntlayer('home');
        console.log(h.title);
      `;
      const output = rename(code, ctx);
      expect(output).not.toContain(`'hero'`);
      expect(output).toContain('h.b');
      // The key must stay a string literal — an identifier would be a
      // variable reference.
      expect(output).toMatch(/['"]a['"]\]?\s*:\s*h/);
    });

    it('leaves dynamic computed destructuring keys untouched', () => {
      const fieldRenameMap = buildNestedRenameMapFromContent({
        hero: { subtitle: 'World', title: 'Hello' },
      });
      const ctx = makeContext(new Map([['home', fieldRenameMap]]));
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const key = 'hero';
        const { [key]: h } = useIntlayer('home');
      `;
      const output = rename(code, ctx);
      expect(output).toContain('[key]: h');
    });

    it('skips dictionaries flagged as structural edge cases', () => {
      const fieldRenameMap = buildNestedRenameMapFromContent({
        description: 'x',
        title: 'y',
      });
      const ctx = makeContext(new Map([['homepage', fieldRenameMap]]));
      ctx.dictionariesWithEdgeCases.add('homepage');
      const code = `
        import { useIntlayer } from 'react-intlayer';
        const { title } = useIntlayer('homepage');
      `;
      const output = rename(code, ctx);
      // The JSON pipeline leaves edge-case dictionaries untouched — the
      // source accesses must stay untouched too.
      expect(output).toContain('title');
      expect(output).not.toContain('b: title');
    });

    it('two components consuming the same dictionary both rename consistently', () => {
      // Simulate two separate transform calls (component files) with the same
      // shared pruneContext.  Both must see consistent renames.
      const fieldRenameMap = buildNestedRenameMapFromContent({
        // sorted: footer → 'a', header → 'b'
        footer: 'F',
        header: 'H',
      });
      const ctx = makeContext(new Map([['shared', fieldRenameMap]]));

      const codeA = `
        import { useIntlayer } from 'react-intlayer';
        const { header } = useIntlayer('shared');
      `;
      const codeB = `
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('shared');
        console.log(content.footer);
      `;

      const outputA = rename(codeA, ctx);
      const outputB = rename(codeB, ctx);

      // Component A: header → 'b'
      expect(outputA).toContain('b: header');
      // Component B: footer → 'a'
      expect(outputB).toContain('content.a');
      expect(outputB).not.toMatch(/content\.footer\b/);
    });
  });

  describe('variant reads', () => {
    it('renames the fields read through a variant selector, not the selector', () => {
      const renameMap = buildNestedRenameMapFromDictionary({
        key: 'hero',
        qualifierTypes: ['variant'],
        content: {
          default: { cta: 'Start', headline: 'Default' },
          promo: { headline: 'Promo' },
        },
      });
      const ctx = makeContext(new Map([['hero', renameMap!]]));
      const code = `
        import { useIntlayer } from 'react-intlayer';
        export const Hero = () => {
          const hero = useIntlayer('hero', { variant: 'promo' });
          return [hero.headline, hero.cta];
        };
      `;
      const output = rename(code, ctx);

      // cta → a, headline → b
      expect(output).toContain('hero.b');
      expect(output).toContain('hero.a');
      expect(output).toContain("variant: 'promo'");
    });
  });
});

// ── serializeFieldRenameMap ───────────────────────────────────────────────────

describe('serializeFieldRenameMap', () => {
  it('converts the nested rename maps into plain JSON objects', () => {
    const pruneContext = makeContext(
      new Map([
        [
          'about',
          buildNestedRenameMapFromContent({
            // sorted: section → 'a', title → 'b'
            section: { subtitle: 'S', title: 'T' },
            title: 'T',
          }),
        ],
      ])
    );

    expect(serializeFieldRenameMap(pruneContext)).toEqual({
      about: {
        section: {
          shortName: 'a',
          children: {
            subtitle: { shortName: 'a' },
            title: { shortName: 'b' },
          },
        },
        title: { shortName: 'b' },
      },
    });
  });

  it('omits dictionaries flagged as structural edge cases', () => {
    const pruneContext = makeContext(
      new Map([
        ['about', buildNestedRenameMapFromContent({ title: 'T' })],
        ['contact', buildNestedRenameMapFromContent({ title: 'T' })],
      ])
    );
    pruneContext.dictionariesWithEdgeCases.add('contact');

    expect(Object.keys(serializeFieldRenameMap(pruneContext))).toEqual([
      'about',
    ]);
  });

  it('omits dictionaries whose rename map is empty', () => {
    const pruneContext = makeContext(
      new Map([['about', buildNestedRenameMapFromContent('a plain string')]])
    );

    expect(serializeFieldRenameMap(pruneContext)).toEqual({});
  });

  it('returns an empty object when nothing was minified', () => {
    expect(serializeFieldRenameMap(createPruneContext())).toEqual({});
  });

  it('produces a structure that survives a JSON round-trip', () => {
    const pruneContext = makeContext(
      new Map([
        ['about', buildNestedRenameMapFromContent({ section: { title: 'T' } })],
      ])
    );

    const serialized = serializeFieldRenameMap(pruneContext);

    expect(JSON.parse(JSON.stringify(serialized))).toEqual(serialized);
  });
});
