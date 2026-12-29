import { describe, expect, it } from 'bun:test';
import { transformSync } from '@babel/core';
import {
  LINGUI_CALLERS,
  REACT_I18NEXT_CALLERS as REAL_REACT_I18NEXT_CALLERS,
  REACT_INTL_CALLERS as REAL_REACT_INTL_CALLERS,
} from '@intlayer/config/callers';
import {
  type CallerDescriptor,
  createPruneContext,
  makeUsageAnalyzerBabelPlugin,
  getDictionaryFieldNames,
  type PruneContext,
  preserveFallbackNamespaceFields,
  preserveNestedDictionaryFields,
} from './babel-plugin-intlayer-usage-analyzer';
import { BABEL_PARSER_OPTIONS } from './transformers';

const analyze = (
  code: string,
  filePath = '/app/src/Component.tsx',
  compatCallers?: CallerDescriptor[]
): PruneContext => {
  const pruneContext = createPruneContext();

  transformSync(code, {
    filename: filePath,
    plugins: [makeUsageAnalyzerBabelPlugin(pruneContext, { compatCallers })],
    parserOpts: BABEL_PARSER_OPTIONS,
    babelrc: false,
    configFile: false,
    code: false,
  });

  return pruneContext;
};

/** Caller configs matching what `@intlayer/react-i18next/plugin` injects. */
const REACT_I18NEXT_CALLERS: CallerDescriptor[] = [
  {
    callerName: 'useTranslation',
    library: 'react-i18next',
    importSources: [
      'react-i18next',
      '@intlayer/react-i18next',
      'next-i18next',
      '@intlayer/next-i18next',
    ],
    namespaceSources: [{ from: 'argument', index: 0 }],
    keyPrefixSources: [
      { from: 'option', argumentIndex: 1, property: 'keyPrefix' },
    ],
    translationFunction: 'destructured-t',
  },
];

/** Caller configs matching what `@intlayer/next-intl/plugin` would inject. */
const NEXT_INTL_CALLERS: CallerDescriptor[] = [
  {
    callerName: 'useTranslations',
    library: 'next-intl',
    importSources: ['next-intl', '@intlayer/next-intl'],
    namespaceSources: [{ from: 'argument', index: 0 }],
    translationFunction: 'return-value',
  },
  {
    callerName: 'getTranslations',
    library: 'next-intl',
    importSources: [
      'next-intl/server',
      '@intlayer/next-intl/server',
      'next-intl',
      '@intlayer/next-intl',
    ],
    namespaceSources: [{ from: 'argument', index: 0 }],
    translationFunction: 'return-value',
  },
];

/** Caller configs matching what `@intlayer/i18next/plugin` injects. */
const I18NEXT_CALLERS: CallerDescriptor[] = [
  {
    callerName: 'getFixedT',
    library: 'i18next',
    importSources: ['i18next', '@intlayer/i18next'],
    matchAsMethod: true,
    namespaceSources: [{ from: 'argument', index: 1 }],
    keyPrefixSources: [{ from: 'argument', index: 2 }],
    translationFunction: 'return-value',
  },
];

/** Caller configs matching what `@intlayer/vue-i18n/plugin` injects. */
const VUE_I18N_CALLERS: CallerDescriptor[] = [
  {
    callerName: 'useI18n',
    library: 'vue-i18n',
    importSources: ['vue-i18n', '@intlayer/vue-i18n'],
    namespaceSources: [
      { from: 'option', argumentIndex: 0, property: 'namespace' },
    ],
    translationFunction: 'destructured-t',
  },
];

describe('makeUsageAnalyzerBabelPlugin', () => {
  describe('destructuring pattern', () => {
    it('records accessed fields from destructuring', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const { title, description } = useIntlayer('homepage');
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
      expect(usage as Set<string>).toContain('description');
      expect((usage as Set<string>).size).toBe(2);
    });

    it('records "all" when spread is used in destructuring', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const { title, ...rest } = useIntlayer('homepage');
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });

    it('handles string literal keys in destructuring', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const { 'my-field': myField } = useIntlayer('homepage');
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('my-field');
    });

    it('handles computed string-literal keys in destructuring', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const { ['title']: myTitle } = useIntlayer('homepage');
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });

    it('records "all" for dynamic computed keys in destructuring', () => {
      // The accessed field cannot be attributed statically — recording the
      // key expression's variable name instead would mis-prune the dictionary.
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const key = 'title';
        const { [key]: myTitle } = useIntlayer('homepage');
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });
  });

  describe('direct member access', () => {
    it('records field from useIntlayer().field', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const title = useIntlayer('homepage').title;
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });

    it('records field from useIntlayer()?.field (optional chaining)', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const title = useIntlayer('homepage')?.title;
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });

    it('records field from useIntlayer()["field"] (bracket notation)', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const title = useIntlayer('homepage')['title'];
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });

    it('records "all" for dynamic bracket access', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const key = 'title';
        const title = useIntlayer('homepage')[key];
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });
  });

  describe('plain variable binding', () => {
    it('records fields accessed via member expressions on the variable', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('homepage');
        console.log(content.title);
        console.log(content.description);
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
      expect(usage as Set<string>).toContain('description');
    });

    it('records "all" when variable is passed as function argument', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('homepage');
        doSomething(content);
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });

    it('tracks variant fields through an inline map without renaming them', () => {
      const context = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const appleWatch = useIntlayer('product', { variant: { id: 'apple-watch' } });
        const airpods = useIntlayer('product', { variant: { id: 'airpods-pro' } });
        [appleWatch, airpods].map((entry) => (
          <div key={String(entry?.name)}>{entry?.price} {entry?.description}</div>
        ));
      `);

      expect(context.dictionaryKeyToFieldUsageMap.get('product')).toEqual(
        new Set(['name', 'price', 'description'])
      );
      expect(context.dictionariesSkippingFieldRename.has('product')).toBe(true);
      expect(context.dictionaryKeysWithUntrackedBindings.size).toBe(0);
    });

    it.each([
      'render([product])',
      '[product].map(render)',
      '[product].map((entry) => render(entry))',
      '[product].map((entry) => entry[field])',
      '[product].map((entry, index, items) => items[index].name)',
      '[product].map((entry, ...args) => args[1][0].name)',
      '[product].map(function () { return arguments[0].name })',
    ])('keeps every field when an array escapes through %s', (expression) => {
      const context = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const product = useIntlayer('product');
        ${expression};
      `);

      expect(context.dictionaryKeyToFieldUsageMap.get('product')).toBe('all');
      expect(context.dictionaryKeysWithUntrackedBindings.has('product')).toBe(
        true
      );
    });
  });

  describe('getIntlayer support', () => {
    it('records fields from getIntlayer calls', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        const { title } = getIntlayer('homepage');
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });
  });

  describe('awaited getIntlayer support', () => {
    it('records fields destructured from the awaited result', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = async (locale) => {
          const { title } = await getIntlayer('homepage', locale);
          return title;
        };
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });

    it('records fields read off the awaited result', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = async (locale) =>
          (await getIntlayer('homepage', locale)).title;
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });

    it('records fields read through the awaited binding', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = async (locale) => {
          const content = await getIntlayer('homepage', locale);
          return content.title;
        };
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });
  });

  describe('awaited getIntlayer support', () => {
    it('records fields destructured from the awaited result', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = async (locale) => {
          const { title } = await getIntlayer('homepage', locale);
          return title;
        };
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toEqual(new Set(['title']));
    });

    it('keeps every field when the content is read through .then', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = (locale) =>
          getIntlayer('homepage', locale).then((content) => content.title);
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });

    it('keeps every field when a bound content is read through .then', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = (locale) => {
          const content = getIntlayer('homepage', locale);
          return content.then(({ title }) => title);
        };
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });
  });

  describe('Promise.all destructuring', () => {
    it('tracks each element of the destructured array pattern', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = async (locale) => {
          const [data, page, { description }] = await Promise.all([
            fetchData(),
            getIntlayer('page', locale),
            getIntlayer('product', locale),
          ]);
          return [data, page.metadata.title, description];
        };
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('page')).toEqual(
        new Set(['metadata'])
      );
      expect(ctx.dictionaryKeyToFieldUsageMap.get('product')).toEqual(
        new Set(['description'])
      );
      expect(ctx.dictionaryKeysWithUntrackedBindings.size).toBe(0);
    });

    it('records nothing for an element skipped by a hole', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = async () => {
          const [, product] = await Promise.all([
            getIntlayer('page'),
            getIntlayer('product'),
          ]);
          return product.title;
        };
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.has('page')).toBe(false);
      expect(ctx.dictionaryKeyToFieldUsageMap.get('product')).toEqual(
        new Set(['title'])
      );
    });

    it('marks "all" when the Promise.all result is not destructured', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = async () => {
          const results = await Promise.all([getIntlayer('page')]);
          return results[0].title;
        };
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('page')).toBe('all');
    });

    it('marks "all" when a rest element covers the call', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        export const load = async () => {
          const [...all] = await Promise.all([getIntlayer('page')]);
          return all;
        };
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('page')).toBe('all');
    });
  });

  describe('TypeScript casts', () => {
    it('looks through a cast on the call before destructuring', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const Table = () => {
          const { comparisonTable } = useIntlayer('pricing') as any;
          const { title, features } = comparisonTable;
          return title + features.storage;
        };
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('pricing')).toEqual(
        new Set(['comparisonTable'])
      );
      expect(ctx.dictionaryKeysWithUntrackedBindings.size).toBe(0);
      expect([
        ...(ctx.dictionaryKeysWithOpaqueFields.get('pricing')?.keys() ?? []),
      ]).toEqual(['comparisonTable.title', 'comparisonTable.features.storage']);
    });

    it('looks through a cast inside a member chain', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const Bar = () => {
          const { navigation } = useIntlayer('admin');
          return (navigation.management as any).affiliate.label.value;
        };
      `);

      const opaque = ctx.dictionaryKeysWithOpaqueFields.get('admin');
      expect(opaque?.has('navigation.management')).not.toBe(true);
    });
  });

  describe('field aliases and test-only uses', () => {
    it('ignores the content listed in a hook dependency array', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const Search = () => {
          const content = useIntlayer('search');
          const { groups } = useIntlayer('menu');
          return useMemo(
            () => content.title + groups.pages.label,
            [content, groups]
          );
        };
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('search')).toEqual(
        new Set(['title'])
      );
      expect(
        ctx.dictionaryKeysWithOpaqueFields.get('menu')?.has('groups') ?? false
      ).toBe(false);
    });

    it('keeps the content passed in an array that is no dependency list', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const Search = () => render(Item, [useIntlayer('search').title, content]);
        const content = useIntlayer('menu');
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('menu')).toBe('all');
    });

    it('records the fields an SFC script reads next to its template', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'svelte-intlayer';
        const content = useIntlayer('page');
        document.title = content.pageTitle;
        `,
        '/app/src/Page.svelte'
      );

      expect(ctx.dictionaryKeyToFieldUsageMap.get('page')).toEqual(
        new Set(['pageTitle'])
      );
      expect(ctx.pendingFrameworkAnalysis.get('/app/src/Page.svelte')).toEqual([
        { variableName: 'content', dictionaryKey: 'page' },
      ]);
    });

    it('follows a const alias and ignores truthiness guards', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const Summary = () => {
          const { labels } = useIntlayer('results');
          const chunkTable = labels?.summary?.chunkTable;
          if (!chunkTable) return null;
          return chunkTable.file;
        };
      `);

      const opaque = ctx.dictionaryKeysWithOpaqueFields.get('results');
      expect(opaque?.has('labels.summary.chunkTable')).not.toBe(true);
      expect(opaque?.has('labels.summary.chunkTable.file')).toBe(true);
    });

    it('keeps local variables opaque in SFC files, whose templates Babel cannot see', () => {
      for (const filePath of [
        '/app/src/Summary.vue',
        '/app/src/Summary.svelte',
        '/app/src/pages/index.astro',
      ]) {
        const ctx = analyze(
          `
          import { useIntlayer } from 'vue-intlayer';
          const { labels } = useIntlayer('results');
          const table = useIntlayer('summary').labels.table;
          `,
          filePath
        );

        const { dictionaryKeysWithOpaqueFields } = ctx;
        expect(
          dictionaryKeysWithOpaqueFields.get('results')?.has('labels')
        ).toBe(true);
        expect(
          dictionaryKeysWithOpaqueFields.get('summary')?.has('labels.table')
        ).toBe(true);
      }
    });

    it('keeps a reassigned alias opaque', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const Summary = () => {
          const { labels } = useIntlayer('results');
          let table = labels.table;
          table = other;
          return table.file;
        };
      `);

      const opaque = ctx.dictionaryKeysWithOpaqueFields.get('results');
      expect(opaque?.has('labels.table')).toBe(true);
    });

    it('keeps a field opaque when used as the left side of ||', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const Summary = () => {
          const { labels } = useIntlayer('results');
          return render(labels.table || fallback);
        };
      `);

      const opaque = ctx.dictionaryKeysWithOpaqueFields.get('results');
      expect(opaque?.has('labels.table')).toBe(true);
    });
  });

  describe('aliased imports', () => {
    it('tracks aliased caller names', () => {
      const ctx = analyze(`
        import { useIntlayer as t } from 'react-intlayer';
        const { title } = t('homepage');
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });
  });

  describe('multiple dictionary keys', () => {
    it('tracks usage for multiple different keys independently', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const { title } = useIntlayer('homepage');
        const { label, placeholder } = useIntlayer('form');
      `);

      const homepageUsage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(homepageUsage).toBeInstanceOf(Set);
      expect(homepageUsage as Set<string>).toContain('title');

      const formUsage = ctx.dictionaryKeyToFieldUsageMap.get('form');
      expect(formUsage).toBeInstanceOf(Set);
      expect(formUsage as Set<string>).toContain('label');
      expect(formUsage as Set<string>).toContain('placeholder');
    });

    it('merges field sets across multiple call sites for the same key', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const { title } = useIntlayer('homepage');
        const { description } = useIntlayer('homepage');
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
      expect(usage as Set<string>).toContain('description');
    });

    it('upgrades to "all" if any call site cannot be analysed', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const { title } = useIntlayer('homepage');
        const content = useIntlayer('homepage');
        doSomething(content);
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });
  });

  describe('no intlayer usage', () => {
    it('does not record anything for files with no intlayer imports', () => {
      const ctx = analyze(`
        import React from 'react';
        const App = () => <div>Hello</div>;
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.size).toBe(0);
    });
  });

  describe('bare call (discarded result)', () => {
    it('does not record any usage for bare calls with discarded result', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        useIntlayer('homepage');
      `);

      // Bare call contributes no usage info — the key should not appear in
      // the map (or may appear as an empty set depending on other call sites).
      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(
        usage === undefined || (usage instanceof Set && usage.size === 0)
      ).toBe(true);
    });
  });

  describe('vanilla chainable .onChange() subscription', () => {
    it('reads the fields out of the callback instead of recording onChange', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'vanilla-intlayer';
        const content = useIntlayer('homepage').onChange((newContent) => {
          document.querySelector('h1').textContent = String(newContent.title);
        });
        document.querySelector('p').textContent = String(content.readTheDocs);
        `,
        '/app/src/main.ts'
      );

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toEqual(new Set(['title', 'readTheDocs']));
      expect(usage).not.toContain('onChange');
      expect(ctx.dictionaryKeysWithUntrackedBindings.has('homepage')).toBe(
        false
      );
    });

    it('does not mark onChange as an opaque field', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'vanilla-intlayer';
        useIntlayer('homepage').onChange((c) => render(c.title));
        `,
        '/app/src/main.ts'
      );

      const opaque = ctx.dictionaryKeysWithOpaqueFields.get('homepage');
      expect(opaque?.has('onChange')).not.toBe(true);
      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toEqual(
        new Set(['title'])
      );
    });

    it('supports a destructured callback parameter', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'vanilla-intlayer';
        useIntlayer('homepage').onChange(({ title, subtitle }) => {
          render(title, subtitle);
        });
        `,
        '/app/src/main.ts'
      );

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toEqual(
        new Set(['title', 'subtitle'])
      );
    });

    it('follows the content returned by the chained call', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'vanilla-intlayer';
        const content = useIntlayer('homepage')
          .onChange((c) => render(c.title));
        el.textContent = String(content.footer);
        `,
        '/app/src/main.ts'
      );

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toEqual(
        new Set(['title', 'footer'])
      );
    });

    it('handles onChange called on a plain variable binding', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'vanilla-intlayer';
        const content = useIntlayer('homepage');
        content.onChange((c) => render(c.title));
        el.textContent = String(content.footer);
        `,
        '/app/src/main.ts'
      );

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toEqual(
        new Set(['title', 'footer'])
      );
      expect(ctx.dictionaryKeysWithUntrackedBindings.has('homepage')).toBe(
        false
      );
    });

    it('keeps every field when the callback consumes the content opaquely', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'vanilla-intlayer';
        useIntlayer('homepage').onChange((c) => renderAll(c));
        `,
        '/app/src/main.ts'
      );

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });

    it('still treats an uncalled .onChange reference as a field access', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'vanilla-intlayer';
        const handler = useIntlayer('homepage').onChange;
        `,
        '/app/src/main.ts'
      );

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toEqual(
        new Set(['onChange'])
      );
    });
  });

  describe('lit chainable .observe(host) binding', () => {
    it('keeps every field when the bound content lands on a class field', () => {
      const ctx = analyze(
        `
        import { LitElement, html } from 'lit';
        import { useIntlayer } from 'lit-intlayer';
        class MyElement extends LitElement {
          content = useIntlayer('homepage').observe(this);
          render() {
            const { content } = this;
            return html\`<h1>\${content.title}</h1>\`;
          }
        }
        `,
        '/app/src/my-element.ts'
      );

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).not.toEqual(new Set(['observe']));
      expect(ctx.dictionaryKeysWithUntrackedBindings.has('homepage')).toBe(
        true
      );
    });

    it('follows the content returned by .observe() into a local binding', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'lit-intlayer';
        const render = (host) => {
          const content = useIntlayer('homepage').observe(host);
          return content.title;
        };
        `,
        '/app/src/render.ts'
      );

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toEqual(
        new Set(['title'])
      );
    });
  });

  describe('SFC deferral', () => {
    it('registers Vue files in pendingFrameworkAnalysis for plain variable bindings', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'vue-intlayer';
        const content = useIntlayer('homepage');
        `,
        '/app/src/Component.vue'
      );

      // The binding is deferred — not in the main usage map yet
      expect(ctx.pendingFrameworkAnalysis.has('/app/src/Component.vue')).toBe(
        true
      );
      const pending = ctx.pendingFrameworkAnalysis.get(
        '/app/src/Component.vue'
      )!;
      expect(pending.some((e) => e.dictionaryKey === 'homepage')).toBe(true);
    });

    it('registers Svelte files in pendingFrameworkAnalysis for plain variable bindings', () => {
      const ctx = analyze(
        `
        import { useIntlayer } from 'svelte-intlayer';
        const content = useIntlayer('homepage');
        `,
        '/app/src/Component.svelte'
      );

      expect(
        ctx.pendingFrameworkAnalysis.has('/app/src/Component.svelte')
      ).toBe(true);
    });

    it('registers Astro files in pendingFrameworkAnalysis for plain variable bindings', () => {
      // In Astro, the variable declared in the frontmatter is used in the
      // HTML template — invisible to Babel — so it must be deferred.
      const ctx = analyze(
        `
        import { getIntlayer } from 'intlayer';
        const content = getIntlayer('homepage', locale);
        `,
        '/app/src/pages/index.astro'
      );

      expect(
        ctx.pendingFrameworkAnalysis.has('/app/src/pages/index.astro')
      ).toBe(true);
      const pending = ctx.pendingFrameworkAnalysis.get(
        '/app/src/pages/index.astro'
      )!;
      expect(pending.some((e) => e.dictionaryKey === 'homepage')).toBe(true);
    });
  });

  describe('Solid / Angular signal accessor pattern', () => {
    it('records fields accessed via content().field', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const t = content().title;
        const d = content().description;
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
      expect(usage as Set<string>).toContain('description');
      expect((usage as Set<string>).size).toBe(2);
    });

    it('records fields read through a module-scope accessor', () => {
      const ctx = analyze(`
        import { getIntlayer } from 'intlayer';
        const content = () => getIntlayer('homepage');
        const LABELS = { get title() { return content().title; } };
        const SUFFIX = content().description + ' ';
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toEqual(
        new Set(['title', 'description'])
      );
    });

    it('records fields accessed via content()?.field (optional chaining)', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const t = content()?.title;
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });

    it('marks "all" when content() is passed opaquely (no field access)', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        doSomething(content());
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });

    it('marks "all" when content()[dynamicKey] is used', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const key = 'title';
        const t = content()[key];
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });

    it('mixes signal accessor with direct member access on the same key', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const a = content().title;
        const b = content().subtitle;
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
      expect(usage as Set<string>).toContain('subtitle');
    });

    it('records fields from destructuring the signal call', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const { title, description } = content();
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
      expect(usage as Set<string>).toContain('description');
    });

    it('records fields from optional call expression', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const t = content?.().title;
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
    });

    it('records fields accessed via content.field (new proxy-based API)', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const t = content.title;
        const d = content.description;
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
      expect(usage as Set<string>).toContain('description');
      expect((usage as Set<string>).size).toBe(2);
    });

    it('marks "all" when variable is destructured (secondary destructuring cannot be statically traced)', () => {
      // const { title } = content uses the variable in init position of a
      // VariableDeclarator — the analyzer conservatively marks 'all' here because
      // tracking fields through secondary destructuring of a bound variable would
      // require a deeper analysis pass. The prune plugin then keeps all fields.
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const { title, description } = content;
      `);

      expect(ctx.dictionaryKeyToFieldUsageMap.get('homepage')).toBe('all');
    });

    it('mixes new proxy API with legacy signal accessor on the same key', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'solid-intlayer';
        const content = useIntlayer('homepage');
        const a = content.title;
        const b = content().subtitle;
      `);

      const usage = ctx.dictionaryKeyToFieldUsageMap.get('homepage');
      expect(usage).toBeInstanceOf(Set);
      expect(usage as Set<string>).toContain('title');
      expect(usage as Set<string>).toContain('subtitle');
    });
  });

  describe('opaque consumption detection', () => {
    /** Collects the recorded opaque field paths for a dictionary key. */
    const getOpaqueFieldPaths = (
      ctx: PruneContext,
      dictionaryKey: string
    ): string[][] =>
      [
        ...(ctx.dictionaryKeysWithOpaqueFields.get(dictionaryKey)?.values() ??
          []),
      ].map((occurrence) => occurrence.fieldPath);

    it('marks a top-level field passed as a function argument', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('homepage');
        renderCard(content.hero);
      `);

      expect(getOpaqueFieldPaths(ctx, 'homepage')).toContainEqual(['hero']);
    });

    it('marks the terminal of a deep member chain — not the top-level field', () => {
      // <Card data={content.sections.hero} /> equivalent: the escaping value
      // is sections.hero, so only ITS children must keep their names —
      // renames elsewhere under sections stay possible.
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('homepage');
        renderCard(content.sections.hero);
      `);

      const opaqueFieldPaths = getOpaqueFieldPaths(ctx, 'homepage');
      expect(opaqueFieldPaths).toContainEqual(['sections', 'hero']);
      expect(opaqueFieldPaths).not.toContainEqual(['sections']);
    });

    it('records the full path when a leaf value escapes (harmless to clear)', () => {
      // Leaf values have no children, so clearing the recorded path is a
      // no-op — but the intermediate fields must NOT be marked opaque.
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('homepage');
        console.log(content.sections.hero.title);
      `);

      const opaqueFieldPaths = getOpaqueFieldPaths(ctx, 'homepage');
      expect(opaqueFieldPaths).toContainEqual(['sections', 'hero', 'title']);
      expect(opaqueFieldPaths).not.toContainEqual(['sections', 'hero']);
      expect(opaqueFieldPaths).not.toContainEqual(['sections']);
    });

    it('marks values escaping through secondary destructuring', () => {
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const { section } = useIntlayer('homepage');
        const { modal } = section;
        renderModal(modal);
      `);

      expect(getOpaqueFieldPaths(ctx, 'homepage')).toContainEqual([
        'section',
        'modal',
      ]);
    });

    it('marks the current path on dynamic computed access along a chain', () => {
      // content.hero[key] — the renamer cannot rewrite the dynamic key, so
      // hero's children must keep their original names.
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('homepage');
        const key = 'title';
        const value = content.hero[key];
      `);

      expect(getOpaqueFieldPaths(ctx, 'homepage')).toContainEqual(['hero']);
    });

    it('marks the parent path when secondary destructuring uses a rest element', () => {
      // const { title, ...rest } = section — rest re-exposes the remaining
      // fields under their original names.
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const { section } = useIntlayer('homepage');
        const { title, ...rest } = section;
      `);

      expect(getOpaqueFieldPaths(ctx, 'homepage')).toContainEqual(['section']);
    });

    it('does not mark destructuring at the end of a chain as opaque', () => {
      // const { title } = content.hero — fully rewritable by the renamer, so
      // nothing must be marked opaque.
      const ctx = analyze(`
        import { useIntlayer } from 'react-intlayer';
        const content = useIntlayer('homepage');
        const { title } = content.hero;
      `);

      expect(ctx.dictionaryKeysWithOpaqueFields.has('homepage')).toBe(false);
    });
  });

  describe('compat namespace callers', () => {
    describe('react-i18next / next-i18next — useTranslation', () => {
      it('records the first path segment of each t() call as a top-level field', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'react-i18next';
          const { t } = useTranslation('about');
          const a = t('counter.label');
          const b = t('title');
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('counter');
        expect(usage as Set<string>).toContain('title');
        expect((usage as Set<string>).size).toBe(2);
      });

      it('marks the dictionary as skipping field rename', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'react-i18next';
          const { t } = useTranslation('about');
          t('counter.label');
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        expect(ctx.dictionariesSkippingFieldRename.has('about')).toBe(true);
      });

      it('also matches the @intlayer/react-i18next adapter import', () => {
        const ctx = analyze(
          `
          import { useTranslation } from '@intlayer/react-i18next';
          const { t } = useTranslation('about');
          t('counter.label');
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('counter');
      });

      it('matches the next-i18next/pages import source', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'next-i18next/pages';
          const { t } = useTranslation('about');
          t('hero.title');
        `,
          undefined,
          REAL_REACT_I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('hero');
      });

      it('matches the next-i18next import source', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'next-i18next';
          const { t } = useTranslation('about');
          t('hero.title');
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('hero');
      });

      it('honours a static keyPrefix and uses its first segment as the field', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'react-i18next';
          const { t } = useTranslation('about', { keyPrefix: 'counter' });
          t('label');
          t('value');
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('counter');
        expect((usage as Set<string>).size).toBe(1);
      });

      it('falls back to the "translation" namespace when none is given', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'react-i18next';
          const { t } = useTranslation();
          t('greeting');
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('translation');
        expect(usage as Set<string>).toContain('greeting');
      });

      it('marks "all" when t is passed opaquely to another function', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'react-i18next';
          const { t } = useTranslation('about');
          renderWith(t);
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('about')).toBe('all');
      });

      it('marks "all" when a t() key is computed dynamically', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'react-i18next';
          const { t } = useTranslation('about');
          t(dynamicKey);
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('about')).toBe('all');
      });

      it('does not match useTranslation imported from an unrelated module', () => {
        const ctx = analyze(
          `
          import { useTranslation } from './my-custom-hook';
          const { t } = useTranslation('about');
          t('counter.label');
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.has('about')).toBe(false);
      });

      it('resolves a static template-literal first segment', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'react-i18next';
          const { t } = useTranslation('about');
          t(\`items.\${index}\`);
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('items');
      });

      it('marks "all" when the template-literal first segment is dynamic', () => {
        const ctx = analyze(
          `
          import { useTranslation } from 'react-i18next';
          const { t } = useTranslation('about');
          t(\`\${section}.label\`);
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('about')).toBe('all');
      });
    });

    describe('next-intl — useTranslations / getTranslations', () => {
      it('records fields from a directly-returned t (client)', () => {
        const ctx = analyze(
          `
          import { useTranslations } from 'next-intl';
          const t = useTranslations('about');
          t('counter.label');
          t('title');
        `,
          undefined,
          NEXT_INTL_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('counter');
        expect(usage as Set<string>).toContain('title');
      });

      it('records fields from an awaited getTranslations (server)', () => {
        const ctx = analyze(
          `
          import { getTranslations } from 'next-intl/server';
          const t = await getTranslations('about');
          t('hero.title');
        `,
          undefined,
          NEXT_INTL_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('hero');
      });

      it('reads the namespace from the object form of getTranslations', () => {
        const ctx = analyze(
          `
          import { getTranslations } from 'next-intl/server';
          const t = await getTranslations({ locale: 'en', namespace: 'about' });
          t('hero.title');
        `,
          undefined,
          NEXT_INTL_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('hero');
      });

      it('splits a nested namespace into dictionary key and prefix field', () => {
        const ctx = analyze(
          `
          import { useTranslations } from 'next-intl';
          const t = useTranslations('about.counter');
          t('label');
          t('increment');
        `,
          undefined,
          NEXT_INTL_CALLERS
        );

        // dictionary 'about', consumed top-level field 'counter'
        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('counter');
        expect((usage as Set<string>).size).toBe(1);
        expect(ctx.dictionaryKeyToFieldUsageMap.has('about.counter')).toBe(
          false
        );
        expect(ctx.dictionariesSkippingFieldRename.has('about')).toBe(true);
      });

      it('uses only the first prefix segment of a deeply nested namespace', () => {
        const ctx = analyze(
          `
          import { useTranslations } from 'next-intl';
          const t = useTranslations('about.counter.controls');
          t('label');
        `,
          undefined,
          NEXT_INTL_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('counter');
        expect((usage as Set<string>).size).toBe(1);
      });
    });

    describe('i18next — getFixedT', () => {
      it('reads the namespace from the second argument (method call)', () => {
        const ctx = analyze(
          `
          import i18next from 'i18next';
          const t = i18next.getFixedT(null, 'about');
          t('counter.label');
        `,
          undefined,
          I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('counter');
      });

      it('honours the keyPrefix third argument', () => {
        const ctx = analyze(
          `
          import i18next from 'i18next';
          const t = i18next.getFixedT(null, 'about', 'counter');
          t('label');
        `,
          undefined,
          I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('counter');
        expect((usage as Set<string>).size).toBe(1);
      });
    });

    describe('vue-i18n — useI18n (SFC safety)', () => {
      it('marks "all" for SFC files because t may be used in the template', () => {
        const ctx = analyze(
          `
          import { useI18n } from 'vue-i18n';
          const { t } = useI18n({ namespace: 'about' });
          const label = t('counter.label');
        `,
          '/app/src/Component.vue',
          VUE_I18N_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('about')).toBe('all');
        expect(ctx.dictionariesSkippingFieldRename.has('about')).toBe(true);
      });

      it('reads the namespace from the options object in a plain TS file', () => {
        const ctx = analyze(
          `
          import { useI18n } from 'vue-i18n';
          const { t } = useI18n({ namespace: 'about' });
          t('counter.label');
        `,
          undefined,
          VUE_I18N_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage as Set<string>).toContain('counter');
      });
    });

    describe('interaction with native intlayer usage', () => {
      it('merges compat and native field usage for the same dictionary', () => {
        const ctx = analyze(
          `
          import { useIntlayer } from 'react-intlayer';
          import { useTranslation } from 'react-i18next';
          const { title } = useIntlayer('about');
          const { t } = useTranslation('about');
          t('counter.label');
        `,
          undefined,
          REACT_I18NEXT_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('title');
        expect(usage as Set<string>).toContain('counter');
      });
    });

    describe('lingui — i18n._ / i18n.t (translationFunction: self)', () => {
      // Mirrors compat/lingui/src/plugin: lingui catalogs are flat, so the whole
      // dotted id is the consumed field (`flatKey: true`).
      const LINGUI_CALLERS: CallerDescriptor[] = [
        {
          callerName: '_',
          library: 'lingui',
          importSources: ['@lingui/core', '@intlayer/lingui'],
          matchAsMethod: true,
          namespaceSources: [{ from: 'fixed', value: 'messages' }],
          translationFunction: 'self',
          flatKey: true,
        },
        {
          callerName: 't',
          library: 'lingui',
          importSources: ['@lingui/core', '@intlayer/lingui'],
          matchAsMethod: true,
          namespaceSources: [{ from: 'fixed', value: 'messages' }],
          translationFunction: 'self',
          flatKey: true,
        },
      ];

      it('records the full flat dotted key from a string id (i18n._)', () => {
        const ctx = analyze(
          `
          const result = i18n._('results-table.bundleSize', { name: 'Alice' });
        `,
          '/app/src/Component.tsx',
          LINGUI_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('messages');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('results-table.bundleSize');
        // The first-segment must NOT be recorded — it is not a real catalog key.
        expect(usage as Set<string>).not.toContain('results-table');
      });

      it('records the top-level key for a flat id without dots (i18n._)', () => {
        const ctx = analyze(
          `
          const result = i18n._('greeting');
        `,
          '/app/src/Component.tsx',
          LINGUI_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('messages');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('greeting');
      });

      it('records the full flat dotted key from a descriptor id', () => {
        const ctx = analyze(
          `
          const result = i18n._({ id: 'home.title', message: 'Welcome' });
        `,
          '/app/src/Component.tsx',
          LINGUI_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('messages');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('home.title');
        expect(usage as Set<string>).not.toContain('home');
      });

      it('records "all" for a dynamic id (hashed macro output)', () => {
        const ctx = analyze(
          `
          const hashId = computeId();
          i18n._(hashId, { name: 'Bob' });
        `,
          '/app/src/Component.tsx',
          LINGUI_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('messages')).toBe('all');
      });

      it('records "all" for a descriptor with a dynamic id', () => {
        const ctx = analyze(
          `
          i18n._({ id: computeId(), message: 'Fallback' });
        `,
          '/app/src/Component.tsx',
          LINGUI_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('messages')).toBe('all');
      });

      it('merges multiple static i18n._ calls into the messages field set', () => {
        const ctx = analyze(
          `
          i18n._('home.title');
          i18n._('about.description');
        `,
          '/app/src/Component.tsx',
          LINGUI_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('messages');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('home.title');
        expect(usage as Set<string>).toContain('about.description');
      });

      it('tracks i18n.t as an alias for i18n._', () => {
        const ctx = analyze(
          `
          i18n.t('home.title');
        `,
          '/app/src/Component.tsx',
          LINGUI_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('messages');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('home.title');
      });
    });

    describe('translationFunction: all', () => {
      it('marks the entire dictionary as used without tracking fields', () => {
        const ctx = analyze(
          `
          import { useAllDictionary } from 'some-lib';
          const t = useAllDictionary('catalog');
        `,
          '/app/src/Component.tsx',
          [
            {
              callerName: 'useAllDictionary',
              library: 'test',
              importSources: ['some-lib'],
              namespaceSources: [{ from: 'argument', index: 0 }],
              translationFunction: 'all',
            },
          ]
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('catalog')).toBe('all');
      });
    });

    describe('namespaceSources: [{ from: fixed }]', () => {
      it('always resolves to the configured fixed namespace value', () => {
        const ctx = analyze(
          `
          myLib.translate('greeting');
        `,
          '/app/src/Component.tsx',
          [
            {
              callerName: 'translate',
              library: 'test',
              importSources: ['my-lib'],
              matchAsMethod: true,
              namespaceSources: [{ from: 'fixed', value: 'global-messages' }],
              translationFunction: 'self',
            },
          ]
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('global-messages');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('greeting');
      });

      it('records only the first segment of a dotted key when flatKey is unset', () => {
        const ctx = analyze(
          `
          myLib.translate('home.title');
        `,
          '/app/src/Component.tsx',
          [
            {
              callerName: 'translate',
              library: 'test',
              importSources: ['my-lib'],
              matchAsMethod: true,
              namespaceSources: [{ from: 'fixed', value: 'global-messages' }],
              translationFunction: 'self',
            },
          ]
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('global-messages');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('home');
        expect(usage as Set<string>).not.toContain('home.title');
      });
    });

    describe('react-intl — formatMessage (namespace: path-first-segment)', () => {
      const REACT_INTL_CALLERS: CallerDescriptor[] = [
        {
          callerName: 'formatMessage',
          library: 'react-intl',
          importSources: ['react-intl', '@intlayer/react-intl'],
          matchAsMethod: true,
          namespaceSources: [{ from: 'path-first-segment' }],
          translationFunction: 'self',
        },
      ];

      it('extracts dictionaryKey from the first segment and field from the second', () => {
        const ctx = analyze(
          `
          const result = intl.formatMessage({ id: 'home.title' });
        `,
          '/app/src/Component.tsx',
          REACT_INTL_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('home');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('title');
      });

      it('records values argument does not affect field resolution', () => {
        const ctx = analyze(
          `
          intl.formatMessage({ id: 'home.title' }, { name: 'Alice' });
        `,
          '/app/src/Component.tsx',
          REACT_INTL_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('home');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('title');
      });

      it('records "all" for a single-segment id (id equals dict key)', () => {
        const ctx = analyze(
          `
          intl.formatMessage({ id: 'greeting' });
        `,
          '/app/src/Component.tsx',
          REACT_INTL_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('greeting')).toBe('all');
      });

      it('records "all" for a dynamic descriptor id', () => {
        const ctx = analyze(
          `
          intl.formatMessage({ id: computeId() });
        `,
          '/app/src/Component.tsx',
          REACT_INTL_CALLERS
        );

        // dictionaryKey is dynamic → cannot resolve → no entry recorded
        expect(ctx.dictionaryKeyToFieldUsageMap.size).toBe(0);
      });

      it('records "all" for a dynamic first argument', () => {
        const ctx = analyze(
          `
          const descriptor = buildDescriptor();
          intl.formatMessage(descriptor);
        `,
          '/app/src/Component.tsx',
          REACT_INTL_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.size).toBe(0);
      });

      it('handles deep paths by recording only the second segment as the field', () => {
        const ctx = analyze(
          `
          intl.formatMessage({ id: 'home.banner.cta' });
        `,
          '/app/src/Component.tsx',
          REACT_INTL_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('home');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('banner');
        // The flat field of a message file (`banner.cta`) is kept as well
        expect(usage as Set<string>).toContain('banner.cta');
        expect(usage as Set<string>).not.toContain('cta');
      });

      it('merges multiple formatMessage calls into the same dictionary', () => {
        const ctx = analyze(
          `
          intl.formatMessage({ id: 'home.title' });
          intl.formatMessage({ id: 'home.description' });
        `,
          '/app/src/Component.tsx',
          REACT_INTL_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('home');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('title');
        expect(usage as Set<string>).toContain('description');
      });

      it('handles calls across multiple dictionaries', () => {
        const ctx = analyze(
          `
          intl.formatMessage({ id: 'home.title' });
          intl.formatMessage({ id: 'about.subtitle' });
        `,
          '/app/src/Component.tsx',
          REACT_INTL_CALLERS
        );

        const homeUsage = ctx.dictionaryKeyToFieldUsageMap.get('home');
        expect(homeUsage).toBeInstanceOf(Set);
        expect(homeUsage as Set<string>).toContain('title');

        const aboutUsage = ctx.dictionaryKeyToFieldUsageMap.get('about');
        expect(aboutUsage).toBeInstanceOf(Set);
        expect(aboutUsage as Set<string>).toContain('subtitle');
      });

      it('also works when formatMessage is called as a plain function via method-match', () => {
        const ctx = analyze(
          `
          const myIntl = getIntlInstance();
          myIntl.formatMessage({ id: 'nav.links' });
        `,
          '/app/src/Component.tsx',
          REACT_INTL_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('nav');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('links');
      });
    });

    describe('methods destructured from a compat caller', () => {
      it('follows formatMessage destructured from useIntl()', () => {
        const ctx = analyze(
          `
          import { useIntl } from 'react-intl';
          const Home = () => {
            const { formatMessage: format } = useIntl();
            return format({ id: 'home.title' }) + format({ id: 'home.greeting' });
          };
        `,
          '/app/src/Home.tsx',
          REAL_REACT_INTL_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('home')).toEqual(
          new Set(['title', 'greeting'])
        );
      });

      it('follows t destructured from useLingui()', () => {
        const ctx = analyze(
          `
          import { useLingui } from '@lingui/react/macro';
          const Home = () => {
            const { t } = useLingui();
            return t({ id: 'home.title', message: 'Welcome' });
          };
        `,
          '/app/src/Home.tsx',
          LINGUI_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.get('home')).toEqual(
          new Set(['title'])
        );
      });

      it('ignores a function of the same name from another source', () => {
        const ctx = analyze(
          `
          import { useIntl } from 'react-intl';
          const { formatMessage } = createFormatter();
          formatMessage({ id: 'home.title' });
        `,
          '/app/src/Home.tsx',
          REAL_REACT_INTL_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.has('home')).toBe(false);
      });
    });

    describe('react-intl — <FormattedMessage id> (jsxIdAttribute)', () => {
      const REACT_INTL_JSX_CALLERS: CallerDescriptor[] = [
        {
          callerName: 'formatMessage',
          library: 'react-intl',
          importSources: ['react-intl', '@intlayer/react-intl'],
          matchAsMethod: true,
          namespaceSources: [{ from: 'path-first-segment' }],
          translationFunction: 'self',
        },
        {
          callerName: 'FormattedMessage',
          library: 'react-intl',
          importSources: ['react-intl', '@intlayer/react-intl'],
          jsxIdAttribute: 'id',
          namespaceSources: [{ from: 'path-first-segment' }],
          translationFunction: 'self',
        },
      ];

      it('records the field from a string-literal id attribute', () => {
        const ctx = analyze(
          `
          import { FormattedMessage } from 'react-intl';
          const App = () => <FormattedMessage id="home.title" />;
        `,
          '/app/src/Component.tsx',
          REACT_INTL_JSX_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('home');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('title');
      });

      it('records the field from an expression-container id attribute', () => {
        const ctx = analyze(
          `
          import { FormattedMessage } from 'react-intl';
          const App = () => <FormattedMessage id={'home.subtitle'} values={{ name }} />;
        `,
          '/app/src/Component.tsx',
          REACT_INTL_JSX_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('home');
        expect(usage).toBeInstanceOf(Set);
        expect(usage as Set<string>).toContain('subtitle');
      });

      it('does not track JSX callers that are not imported from a configured source', () => {
        const ctx = analyze(
          `
          import { FormattedMessage } from 'some-other-lib';
          const App = () => <FormattedMessage id="home.title" />;
        `,
          '/app/src/Component.tsx',
          REACT_INTL_JSX_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.has('home')).toBe(false);
      });

      it('skips a dynamic id attribute (leaves dictionary untracked)', () => {
        const ctx = analyze(
          `
          import { FormattedMessage } from 'react-intl';
          const App = ({ id }) => <FormattedMessage id={id} />;
        `,
          '/app/src/Component.tsx',
          REACT_INTL_JSX_CALLERS
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.size).toBe(0);
      });

      it('merges fields used via JSX and via formatMessage on the same dictionary', () => {
        const ctx = analyze(
          `
          import { FormattedMessage, useIntl } from 'react-intl';
          const App = () => {
            const intl = useIntl();
            const label = intl.formatMessage({ id: 'home.description' });
            return <FormattedMessage id="home.title" />;
          };
        `,
          '/app/src/Component.tsx',
          REACT_INTL_JSX_CALLERS
        );

        const usage = ctx.dictionaryKeyToFieldUsageMap.get('home');
        expect(usage).toBeInstanceOf(Set);
        // Both the JSX-only field and the formatMessage field must be kept,
        // otherwise the <FormattedMessage> lookup would break at runtime.
        expect(usage as Set<string>).toContain('title');
        expect(usage as Set<string>).toContain('description');
      });

      it('adds the dictionary to dictionariesSkippingFieldRename', () => {
        const ctx = analyze(
          `
          import { FormattedMessage } from 'react-intl';
          const App = () => <FormattedMessage id="home.title" />;
        `,
          '/app/src/Component.tsx',
          REACT_INTL_JSX_CALLERS
        );

        expect(ctx.dictionariesSkippingFieldRename.has('home')).toBe(true);
      });
    });

    describe('disabling compat analysis', () => {
      it('ignores compat callers when compatCallers is an empty array', () => {
        const ctx = createPruneContext();
        transformSync(
          `
          import { useTranslation } from 'react-i18next';
          const { t } = useTranslation('about');
          t('counter.label');
        `,
          {
            filename: '/app/src/Component.tsx',
            plugins: [makeUsageAnalyzerBabelPlugin(ctx, { compatCallers: [] })],
            parserOpts: BABEL_PARSER_OPTIONS,
            babelrc: false,
            configFile: false,
            code: false,
          }
        );

        expect(ctx.dictionaryKeyToFieldUsageMap.has('about')).toBe(false);
      });
    });
  });
});

describe('preserveNestedDictionaryFields', () => {
  it('should never rename fields of a nest target', () => {
    const pruneContext = createPruneContext();

    preserveNestedDictionaryFields(
      pruneContext,
      new Map([['common', new Set(['period'])]])
    );

    expect(pruneContext.dictionariesSkippingFieldRename.has('common')).toBe(
      true
    );
  });

  it('should seed a usage entry for a nest-only dictionary so it gets pruned', () => {
    const pruneContext = createPruneContext();

    preserveNestedDictionaryFields(
      pruneContext,
      new Map([['common', new Set(['period', 'submit'])]])
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('common')).toEqual(
      new Set(['period', 'submit'])
    );
  });

  it('should union nested fields into an existing call-site usage entry', () => {
    const pruneContext = createPruneContext();
    pruneContext.dictionaryKeyToFieldUsageMap.set('common', new Set(['title']));

    preserveNestedDictionaryFields(
      pruneContext,
      new Map([['common', new Set(['period'])]])
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('common')).toEqual(
      new Set(['title', 'period'])
    );
  });

  it('should keep an existing "all" usage untouched', () => {
    const pruneContext = createPruneContext();
    pruneContext.dictionaryKeyToFieldUsageMap.set('common', 'all');

    preserveNestedDictionaryFields(
      pruneContext,
      new Map([['common', new Set(['period'])]])
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('common')).toBe('all');
  });

  it('should widen to "all" when the whole dictionary is nested', () => {
    const pruneContext = createPruneContext();
    pruneContext.dictionaryKeyToFieldUsageMap.set('common', new Set(['title']));

    preserveNestedDictionaryFields(pruneContext, new Map([['common', 'all']]));

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('common')).toBe('all');
  });

  it('should not seed a usage entry when a source file failed to parse', () => {
    const pruneContext = createPruneContext();
    pruneContext.hasUnparsableSourceFiles = true;

    preserveNestedDictionaryFields(
      pruneContext,
      new Map([['common', new Set(['period'])]])
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.has('common')).toBe(false);
    expect(pruneContext.dictionariesSkippingFieldRename.has('common')).toBe(
      true
    );
  });
});

describe('path-first-segment namespaces from template literals', () => {
  it('attributes a template-literal id to its leading segment', () => {
    const pruneContext = analyze(
      `
        import { useIntl } from "react-intl";
        const intl = useIntl();
        const label = intl.formatMessage({ id: \`home.\${key}\` });
      `,
      '/app/src/Component.tsx',
      REAL_REACT_INTL_CALLERS
    );

    // The full id is dynamic, but the dictionary it lives in is not.
    expect(pruneContext.dictionaryKeyToFieldUsageMap.has('home')).toBe(true);
  });

  it('attributes a bare template-literal argument to its leading segment', () => {
    const pruneContext = analyze(
      `
        import { useIntl } from "react-intl";
        const intl = useIntl();
        const label = intl.formatMessage(\`pricing.\${key}\`);
      `,
      '/app/src/Component.tsx',
      REAL_REACT_INTL_CALLERS
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.has('pricing')).toBe(true);
  });

  it('still refuses an id whose first segment is dynamic', () => {
    const pruneContext = analyze(
      `
        import { useIntl } from "react-intl";
        const intl = useIntl();
        const label = intl.formatMessage({ id: \`\${scope}.title\` });
      `,
      '/app/src/Component.tsx',
      REAL_REACT_INTL_CALLERS
    );

    expect([...pruneContext.dictionaryKeyToFieldUsageMap.keys()]).toEqual([]);
  });
});

describe('getDictionaryFieldNames', () => {
  it('reads plain records, root translation nodes and qualified groups', () => {
    const dictionaryFieldNames = getDictionaryFieldNames([
      { key: 'plain', content: { title: 'a', body: 'b' } },
      {
        key: 'perLocale',
        content: {
          $t: {
            en: { heading: 'a' },
            fr: { heading: 'b', subtitle: 'c' },
          },
        },
      },
      {
        key: 'group',
        qualifierTypes: ['collection'],
        content: { first: { name: 'a' }, second: { price: 1 } },
      } as { key: string; content: unknown },
      { key: 'opaque', content: 'just a string' },
    ]);

    expect([...(dictionaryFieldNames.get('plain') ?? [])]).toEqual([
      'title',
      'body',
    ]);
    expect([...(dictionaryFieldNames.get('perLocale') ?? [])]).toEqual([
      'heading',
      'subtitle',
    ]);
    expect([...(dictionaryFieldNames.get('group') ?? [])]).toEqual([
      'name',
      'price',
    ]);
    expect(dictionaryFieldNames.get('opaque')).toBeNull();
  });
});

describe('preserveFallbackNamespaceFields', () => {
  const dictionaryFieldNames = getDictionaryFieldNames([
    { key: 'app', content: { title: 'a' } },
    { key: 'common', content: { actions: {}, cancel: 'b', unused: 'c' } },
    { key: 'index', content: { login: {}, other: 'd' } },
  ]);

  it('keeps a field read through a fallback namespace in the dictionary declaring it', () => {
    const pruneContext = analyze(
      `
        import { useTranslation } from 'react-i18next';

        export const Component = () => {
          const { t } = useTranslation('app');
          const { t: tCommon } = useTranslation('common');
          return [t('title'), t('actions.save'), tCommon('cancel')];
        };
      `,
      '/app/src/Component.tsx',
      REACT_I18NEXT_CALLERS
    );

    preserveFallbackNamespaceFields(pruneContext, dictionaryFieldNames);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('common')).toEqual(
      new Set(['cancel', 'actions'])
    );
    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('app')).toEqual(
      new Set(['title', 'actions'])
    );
    expect(pruneContext.dictionariesSkippingFieldRename.has('common')).toBe(
      true
    );
  });

  it('keeps the field of an `ns:`-prefixed key in its namespace', () => {
    const pruneContext = createPruneContext();
    pruneContext.dictionaryKeyToFieldUsageMap.set(
      'app',
      new Set(['title', 'common:actions'])
    );
    pruneContext.dictionaryKeyToFieldUsageMap.set(
      'common',
      new Set(['cancel'])
    );

    preserveFallbackNamespaceFields(pruneContext, dictionaryFieldNames);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('common')).toEqual(
      new Set(['cancel', 'actions'])
    );
  });

  it('treats every field of a missing namespace as an orphan', () => {
    const pruneContext = createPruneContext();
    pruneContext.dictionaryKeyToFieldUsageMap.set(
      'translation',
      new Set(['login'])
    );
    pruneContext.dictionaryKeyToFieldUsageMap.set('index', new Set(['other']));

    preserveFallbackNamespaceFields(pruneContext, dictionaryFieldNames);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('index')).toEqual(
      new Set(['other', 'login'])
    );
  });

  it('leaves unrecorded and whole-dictionary usages untouched', () => {
    const pruneContext = createPruneContext();
    pruneContext.dictionaryKeyToFieldUsageMap.set('app', new Set(['cancel']));
    pruneContext.dictionaryKeyToFieldUsageMap.set('index', 'all');

    preserveFallbackNamespaceFields(pruneContext, dictionaryFieldNames);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.has('common')).toBe(false);
    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('index')).toBe('all');
  });

  it('keeps the i18next plural and context variants of a field', () => {
    const pruneContext = createPruneContext();
    pruneContext.dictionaryKeyToFieldUsageMap.set(
      'counter',
      new Set(['clicks'])
    );

    preserveFallbackNamespaceFields(
      pruneContext,
      new Map([
        [
          'counter',
          new Set(['clicks_zero', 'clicks_one', 'clicks_other', 'other']),
        ],
      ])
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('counter')).toEqual(
      new Set(['clicks', 'clicks_zero', 'clicks_one', 'clicks_other'])
    );
  });

  it('keeps the flat dotted keys a nested path may name', () => {
    const pruneContext = analyze(
      `
        import { useTranslation } from 'react-i18next';

        export const Component = () => {
          const { t } = useTranslation('app');
          return [t('features.code'), t('shared.save')];
        };
      `,
      '/app/src/Component.tsx',
      REACT_I18NEXT_CALLERS
    );
    pruneContext.dictionaryKeyToFieldUsageMap.set(
      'common',
      new Set(['cancel'])
    );

    preserveFallbackNamespaceFields(
      pruneContext,
      new Map([
        ['app', new Set(['features.code', 'featuresList', 'unused'])],
        ['common', new Set(['cancel', 'shared.save', 'unused'])],
      ])
    );

    const appFields = pruneContext.dictionaryKeyToFieldUsageMap.get('app');
    expect(appFields).toContain('features.code');
    expect(appFields).not.toContain('featuresList');
    expect(appFields).not.toContain('unused');

    const commonFields =
      pruneContext.dictionaryKeyToFieldUsageMap.get('common');
    expect(commonFields).toContain('shared.save');
    expect(commonFields).not.toContain('unused');
  });

  it('changes nothing when every recorded field exists in its dictionary', () => {
    const pruneContext = createPruneContext();
    pruneContext.dictionaryKeyToFieldUsageMap.set('app', new Set(['title']));
    pruneContext.dictionaryKeyToFieldUsageMap.set(
      'common',
      new Set(['cancel'])
    );

    preserveFallbackNamespaceFields(pruneContext, dictionaryFieldNames);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('common')).toEqual(
      new Set(['cancel'])
    );
    expect(pruneContext.dictionariesSkippingFieldRename.size).toBe(0);
  });
});
