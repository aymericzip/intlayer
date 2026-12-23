import { describe, expect, it, vi } from 'bun:test';
import { buildNestedRenameMapFromContent } from './babel-plugin-intlayer-field-rename';
import type { OptimizePluginOptions } from './babel-plugin-intlayer-optimize';
import {
  createPruneContext,
  INTLAYER_CALLER_NAMES,
  type PruneContext,
  recordFieldUsage,
} from './babel-plugin-intlayer-usage-analyzer';
import {
  analyzeFieldUsageInFile,
  buildUsageCheckRegex,
  getUsageCheckRegex,
  INTLAYER_USAGE_REGEX,
  keepUnparsableSourceDictionaries,
  optimizeSourceFile,
  renameFieldsInSourceFile,
} from './transformers';

vi.mock('@intlayer/engine/utils', () => ({
  getPathHash: (key: string) => `dicHash_${key}`,
}));

/**
 * TanStack Start route shape: the dictionary is read from an async `head`,
 * through `getIntlayer` alone — no `useIntlayer` anywhere in the file.
 */
const ROUTE_HEAD_SOURCE = `
  import { createFileRoute } from '@tanstack/react-router';
  import { getIntlayer } from 'intlayer';

  export const Route = createFileRoute('/{-$locale}')({
    head: async ({ params }) => {
      const { title, keywords } = await getIntlayer(
        'locale-metadata',
        params.locale
      );

      return {
        meta: [{ title }, { name: 'keywords', content: keywords.join(', ') }],
      };
    },
  });
`;

describe('usage-check regexes', () => {
  it('matches every native caller name', () => {
    for (const callerName of INTLAYER_CALLER_NAMES) {
      expect(
        INTLAYER_USAGE_REGEX.test(`const content = ${callerName}('key');`)
      ).toBe(true);
    }
  });

  it('matches a file whose only caller is getIntlayer', () => {
    // A miss here opts the whole file out of the optimize / purge / minify
    // passes, leaving the call to resolve through the dictionary registry —
    // which is empty in browser bundles.
    expect(INTLAYER_USAGE_REGEX.test(ROUTE_HEAD_SOURCE)).toBe(true);
    expect(buildUsageCheckRegex().test(ROUTE_HEAD_SOURCE)).toBe(true);
    expect(getUsageCheckRegex().test(ROUTE_HEAD_SOURCE)).toBe(true);
  });

  it('keeps matching the compat caller names it is given', () => {
    const usageCheckRegex = buildUsageCheckRegex(['useTranslation']);

    expect(usageCheckRegex.test(`const t = useTranslation('ns');`)).toBe(true);
    expect(usageCheckRegex.test(`const t = getIntlayer('key');`)).toBe(true);
  });

  it('does not match unrelated identifiers', () => {
    expect(INTLAYER_USAGE_REGEX.test('const useIntlayerish = 1;')).toBe(false);
    expect(INTLAYER_USAGE_REGEX.test('const myGetIntlayer = 1;')).toBe(false);
  });
});

describe('analyzeFieldUsageInFile', () => {
  it('records the fields a getIntlayer-only file consumes', async () => {
    const pruneContext = createPruneContext();

    await analyzeFieldUsageInFile(
      '/app/src/routes/{-$locale}/route.tsx',
      ROUTE_HEAD_SOURCE,
      pruneContext
    );

    expect(
      pruneContext.dictionaryKeyToFieldUsageMap.get('locale-metadata')
    ).toEqual(new Set(['title', 'keywords']));
  });

  it('parses a .ts file holding a generic arrow function', async () => {
    const pruneContext = createPruneContext();

    await analyzeFieldUsageInFile(
      '/app/src/browser/browserViewportActions.ts',
      `
        import { getIntlayer } from 'intlayer';

        const identity = <Value,>(value: Value): Value => value;
        const pick = <Value>(value: Value) => value;

        export const label = () => identity(getIntlayer('viewport').reset);
      `,
      pruneContext
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('viewport')).toEqual(
      new Set(['reset'])
    );
  });
});

describe('source files with a syntax of their own', () => {
  const analyzedScript = `
    import { useIntlayer } from 'vue-intlayer';
    const { title } = useIntlayer('home');
  `;

  /** Fields recorded for the `home` dictionary. */
  const getHomeUsage = async (filePath: string, code: string) => {
    const pruneContext = createPruneContext();
    await analyzeFieldUsageInFile(filePath, code, pruneContext);

    return pruneContext.dictionaryKeyToFieldUsageMap.get('home');
  };

  it.each([
    ['/app/Card.vue', '<script setup lang="ts">', '</script>'],
    ['/app/Card.svelte', '<script lang="ts">', '</script>'],
    ['/app/Card.astro', '---\n', '\n---\n<p />'],
  ])('parses a generic arrow function in %s', async (filePath, start, end) => {
    const script = `${analyzedScript}
      const pick = <Value>(value: Value) => value;`;

    expect(await getHomeUsage(filePath, `${start}${script}${end}`)).toEqual(
      new Set(['title'])
    );
  });

  it('parses the JSX of a Vue component', async () => {
    const code = `<script lang="tsx">${analyzedScript}
      export default () => <p>{title}</p>;
    </script>`;

    expect(await getHomeUsage('/app/Card.vue', code)).toEqual(
      new Set(['title'])
    );
  });

  it('parses a Flow file', async () => {
    const code = `// @flow
      ${analyzedScript}
      type Props = {| name: ?string |};`;

    expect(await getHomeUsage('/app/Card.js', code)).toEqual(
      new Set(['title'])
    );
  });

  it('records the fields the client script of an Astro page reads', async () => {
    const code = `---
import { getIntlayer } from 'intlayer';
const { title } = getIntlayer('home');
---
<h1>{title}</h1>
<script>
  import { getIntlayer } from 'intlayer';
  alert(getIntlayer('home').message);
</script>`;

    expect(await getHomeUsage('/app/index.astro', code)).toEqual(
      new Set(['title', 'message'])
    );
  });
});

describe('keepUnparsableSourceDictionaries', () => {
  it('keeps every field of the dictionaries the source names', () => {
    const pruneContext = createPruneContext();
    recordFieldUsage(pruneContext, 'home', new Set(['title']));
    recordFieldUsage(pruneContext, 'about', new Set(['title']));
    recordFieldUsage(pruneContext, 'footer', new Set(['title']));

    keepUnparsableSourceDictionaries(
      pruneContext,
      `const { body } = useIntlayer('home'); t("about.body") @@ syntax error`
    );

    expect(pruneContext.hasUnparsableSourceFiles).toBe(true);
    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('home')).toBe('all');
    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('about')).toBe('all');
    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('footer')).toEqual(
      new Set(['title'])
    );
  });
});

describe('optimizeSourceFile with field renaming', () => {
  const makeOptions = (filePath: string): OptimizePluginOptions => ({
    dictionariesDir: '/app/.intlayer/dictionary',
    dictionariesEntryPath: '/app/.intlayer/main/dictionaries.mjs',
    dynamicDictionariesDir: '/app/.intlayer/dynamic_dictionary',
    dynamicDictionariesEntryPath:
      '/app/.intlayer/main/dynamic_dictionaries.mjs',
    fetchDictionariesDir: '/app/.intlayer/fetch_dictionary',
    fetchDictionariesEntryPath: '/app/.intlayer/main/fetch_dictionaries.mjs',
    unmergedDictionariesDir: '/app/.intlayer/unmerged_dictionary',
    unmergedDictionariesEntryPath: '/app/.intlayer/main/unmerged.mjs',
    replaceDictionaryEntry: false,
    importMode: 'static',
    filesList: [filePath],
    dictionaryModeMap: {},
  });

  /** `about` dictionary renamed as `subtitle` → `a`, `title` → `b`. */
  const makeRenameContext = (): PruneContext => {
    const pruneContext = createPruneContext();
    pruneContext.dictionaryKeyToFieldRenameMap.set(
      'about',
      buildNestedRenameMapFromContent({ subtitle: 'S', title: 'T' })
    );
    return pruneContext;
  };

  it('renames and optimizes in one pass, matching two separate passes', async () => {
    const filePath = '/app/src/About.tsx';
    const code = `
      import { useIntlayer } from 'react-intlayer';
      export const About = () => {
        const { title } = useIntlayer('about');
        return title;
      };
    `;
    const options = makeOptions(filePath);

    const renamedCode =
      (await renameFieldsInSourceFile(filePath, code, makeRenameContext())) ??
      code;
    const twoPassResult = await optimizeSourceFile(
      renamedCode,
      filePath,
      options
    );
    const onePassResult = await optimizeSourceFile(
      code,
      filePath,
      options,
      makeRenameContext()
    );

    expect(onePassResult?.code).toBe(twoPassResult?.code);
    expect(onePassResult?.code).toContain('b: title');
    expect(onePassResult?.code).toContain('useDictionary');
    expect(onePassResult?.code).not.toContain("useIntlayer('about')");
  });

  it('binds a dictionary key written with a TypeScript cast', async () => {
    const filePath = '/app/src/readTitle.ts';
    const result = await optimizeSourceFile(
      `import { getIntlayer } from 'intlayer';
       export const readTitle = () => getIntlayer('about' as any).title;`,
      filePath,
      makeOptions(filePath)
    );

    // The import is renamed for the whole file: a call left with its string
    // key would hand that string to `getDictionary`.
    expect(result?.code).toContain('getDictionary as getIntlayer');
    expect(result?.code).toContain('getIntlayer(_dicHash_about).title');
  });
});
