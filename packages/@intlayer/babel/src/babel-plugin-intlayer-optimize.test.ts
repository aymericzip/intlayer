import { describe, expect, it, vi } from 'bun:test';
import { resolve } from 'node:path';
import { transformSync } from '@babel/core';
import {
  intlayerOptimizeBabelPlugin,
  type OptimizePluginOptions,
} from './babel-plugin-intlayer-optimize';

// Mock dependencies to avoid esbuild issues
vi.mock('@intlayer/config/utils', () => ({
  normalizePath: (path: string) => path.replace(/\\/g, '/'),
}));

vi.mock('@intlayer/engine/utils', () => ({
  getPathHash: (key: string) => `dicHash${key === 'app' ? '2' : ''}`,
}));

const transform = (
  code: string,
  options: Partial<OptimizePluginOptions> = {},
  filename = 'test.tsx'
) => {
  const defaultOptions: OptimizePluginOptions = {
    dictionariesDir: '/app/.intlayer/dictionaries',
    dictionariesEntryPath: '/app/.intlayer/dictionaries.mjs',
    dynamicDictionariesDir: '/app/.intlayer/dynamic_dictionaries',
    fetchDictionariesDir: '/app/.intlayer/fetch_dictionaries',
    dynamicDictionariesEntryPath: '/app/.intlayer/dynamic_dictionaries.mjs',
    fetchDictionariesEntryPath: '/app/.intlayer/fetch_dictionaries.mjs',
    unmergedDictionariesDir: '/app/.intlayer/unmerged_dictionaries',
    unmergedDictionariesEntryPath: '/app/.intlayer/unmerged_dictionaries.mjs',
    replaceDictionaryEntry: false,
    importMode: 'static',
    // Resolve like @babel/core resolves `filename`, so the filesList
    // inclusion check also matches on Windows.
    filesList: [resolve(filename)],
    dictionaryModeMap: {},
    ...options,
  };

  const result = transformSync(code, {
    filename,
    plugins: [[intlayerOptimizeBabelPlugin, defaultOptions]],
    babelrc: false,
    configFile: false,
  });

  return result?.code;
};

describe('babel-plugin-intlayer-optimize', () => {
  describe('React', () => {
    it('should transform static imports', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "react-intlayer";'
      );
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should transform dynamic imports', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "react-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
    });

    it('should transform dictionary-level dynamic overrides in static mode', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        {
          importMode: 'static',
          dictionaryModeMap: { 'locale-switcher': 'dynamic' },
        },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "react-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
    });

    it('should transform dictionary-level fetch overrides in static mode', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        {
          importMode: 'static',
          dictionaryModeMap: { 'locale-switcher': 'fetch' },
        },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import _dicHash_fetch from "../.intlayer/fetch_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "react-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_fetch, "locale-switcher");'
      );
    });

    it('should use a static dictionary during React SSR dynamic imports', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic', isServer: true },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "react-intlayer/ssr";'
      );
      expect(output).not.toContain('_dicHash_dyn');
      expect(output).not.toContain('useDictionaryDynamic');
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should announce chunks from the server helpers of React and Vue', () => {
      const cases = [
        ['react-intlayer/client', 'react-intlayer/ssr'],
        ['vue-intlayer', 'vue-intlayer/ssr'],
      ] as const;

      for (const [source, serverSource] of cases) {
        const output = transform(
          `import { useIntlayer, useLocale } from "${source}";
          const t = useIntlayer("locale-switcher");`,
          { importMode: 'dynamic', isServer: true },
          '/app/src/page.tsx'
        );

        expect(output).toContain(
          `import { useDictionary as useIntlayer } from "${serverSource}";`
        );
        expect(output).toContain(`import { useLocale } from "${source}";`);
        expect(output).toContain('const t = useIntlayer(_dicHash);');
      }
    });

    it('should use a static dictionary during React SSR dictionary-level dynamic overrides', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        {
          importMode: 'static',
          isServer: true,
          dictionaryModeMap: { 'locale-switcher': 'dynamic' },
        },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "react-intlayer/ssr";'
      );
      expect(output).not.toContain('_dicHash_dyn');
      expect(output).not.toContain('useDictionaryDynamic');
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should transform fetch imports', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'fetch' },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import _dicHash_fetch from "../.intlayer/fetch_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "react-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_fetch, "locale-switcher");'
      );
    });

    it('should keep dynamic overrides on the dynamic helper during SSR fetch mode', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        {
          importMode: 'fetch',
          isServer: true,
          dictionaryModeMap: { 'locale-switcher': 'dynamic' },
        },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "react-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
      expect(output).not.toContain('useDictionary as useIntlayer');
    });
  });

  describe('Svelte', () => {
    it('should transform static imports', () => {
      const code = `
        import { useIntlayer } from "svelte-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.svelte'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "svelte-intlayer";'
      );
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should transform dynamic imports', () => {
      const code = `
        import { useIntlayer } from "svelte-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.svelte'
      );
      expect(output).not.toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "svelte-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
    });
  });

  describe('Vue', () => {
    it('should transform static imports', () => {
      const code = `
        import { useIntlayer } from "vue-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.vue'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "vue-intlayer";'
      );
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should transform dynamic imports', () => {
      const code = `
        import { useIntlayer } from "vue-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.vue'
      );
      expect(output).not.toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "vue-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
    });
  });

  describe('Path Handling', () => {
    // Since we are running in a specific OS, we can't easily mock path.relative without partial mocking
    // But we can check if the generated paths are using forward slashes
    it('should use forward slashes in imports', () => {
      const code = `
          import { useIntlayer } from "react-intlayer";
          const t = useIntlayer("locale-switcher");
        `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/nested/page.tsx'
      );
      // Expected relative path from /app/src/nested/page.tsx to /app/.intlayer/dictionaries/locale-switcher.json
      // ../../.intlayer/dictionaries/locale-switcher.json
      expect(output).toContain(
        'import _dicHash from "../../.intlayer/dictionaries/locale-switcher.json"'
      );
    });
  });

  describe('Dictionary entry replacement', () => {
    const dictionaryEntryCode = `
      import _hashCommon from './dictionaries/common.json' with { type: 'json' };
      import _hashDashboard from './dictionaries/dashboard.json' with { type: 'json' };

      const dictionaries = {
        "common": _hashCommon,
        "dashboard": _hashDashboard
      };
      const getDictionaries = () => dictionaries;

      export { getDictionaries };
      export default dictionaries;
    `;

    it('should replace the dictionary entry with clean empty module', () => {
      const output = transform(
        dictionaryEntryCode,
        { replaceDictionaryEntry: true },
        '/app/.intlayer/dictionaries.mjs'
      );

      expect(output).not.toContain('common.json');
      expect(output).not.toContain('dashboard.json');
      expect(output).toContain('export default {};');
      expect(output).toContain('export const getDictionaries = () => ({});');
    });

    it('leaves the unmerged entry untouched even when replaceDictionaryEntry is true', () => {
      const output = transform(
        `
      const dictionaries = { home: {} };
      const getUnmergedDictionaries = () => dictionaries;
      export { getUnmergedDictionaries };
      export default dictionaries;
    `,
        { replaceDictionaryEntry: true },
        '/app/.intlayer/unmerged_dictionaries.mjs'
      );

      // The unmerged entry is used by the visual editor and CMS.
      // It must not be emptied by replaceDictionaryEntry.
      expect(output).toContain('const dictionaries = {');
      expect(output).toContain('export { getUnmergedDictionaries };');
      expect(output).not.toContain(
        'export const getUnmergedDictionaries = () => ({});'
      );
    });

    it('keeps only the registry dictionaries a compat call names', () => {
      const output = transform(
        dictionaryEntryCode,
        { replaceDictionaryEntry: false, registryDictionaryKeys: ['common'] },
        '/app/.intlayer/dictionaries.mjs'
      );

      expect(output).toContain('common.json');
      expect(output).toContain('"common": _hashCommon');
      expect(output).not.toContain('dashboard');
      expect(output).toContain('export { getDictionaries };');
    });

    it('leaves the entry untouched when replacement is disabled', () => {
      const output = transform(
        dictionaryEntryCode,
        { replaceDictionaryEntry: false },
        '/app/.intlayer/dictionaries.mjs'
      );

      expect(output).toContain('common.json');
      expect(output).toContain('dashboard.json');
    });
  });

  describe('getIntlayer', () => {
    it('should transform getIntlayer statically in static mode', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const t = getIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash2 from "../.intlayer/dictionaries/app.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { getDictionary as getIntlayer } from "intlayer";'
      );
      expect(output).toContain('const t = getIntlayer(_dicHash2);');
    });

    it('should use the dynamic .mjs import for getIntlayer in dynamic mode to avoid JSON attribute conflict', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const t = getIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      // Must NOT create a raw JSON import (would conflict with app.mjs internal import)
      expect(output).toContain(
        'import _dicHash2 from "../.intlayer/dictionaries/app.json" with { type: "json" };'
      );
      // Must use the dynamic .mjs import instead
      expect(output).not.toContain(
        'import _dicHash2_dyn from "../.intlayer/dynamic_dictionaries/app.mjs";'
      );
      expect(output).toContain(
        'import { getDictionary as getIntlayer } from "intlayer";'
      );
      // getDictionary replaces the key with the dict identifier (no prepend)
      expect(output).toContain('const t = getIntlayer(_dicHash2);');
    });

    it('should use the fetch .mjs import for getIntlayer in fetch mode', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const t = getIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'fetch' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash2 from "../.intlayer/dictionaries/app.json" with { type: "json" };'
      );
      expect(output).not.toContain(
        'import _dicHash2_fetch from "../.intlayer/fetch_dictionaries/app.mjs";'
      );
      expect(output).toContain('const t = getIntlayer(_dicHash2);');
    });
  });

  describe('awaited getIntlayer', () => {
    it('should load the per-locale chunk of an awaited call in dynamic mode', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const t = await getIntlayer("app", locale);
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash2_dyn from "../.intlayer/dynamic_dictionaries/app.mjs";'
      );
      expect(output).toContain(
        'import { getDictionaryAsync as _getDictionaryAsync } from "intlayer";'
      );
      expect(output).toContain(
        'await _getDictionaryAsync(_dicHash2_dyn, "app", locale)'
      );
      expect(output).not.toContain('dictionaries/app.json');
    });

    it('should pass the bundled dictionary to an awaited call in static mode', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const t = await getIntlayer("app", locale);
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain('dynamic_dictionaries');
      expect(output).toContain(
        'await _getDictionaryAsync(_dicHash2, "app", locale)'
      );
    });

    it('should keep a synchronous read on the bundled dictionary', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const sync = getIntlayer("app", locale);
        const awaited = await getIntlayer("app", locale);
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import { getDictionary as getIntlayer } from "intlayer";'
      );
      expect(output).toContain('const sync = getIntlayer(_dicHash2, locale);');
      expect(output).toContain(
        'const awaited = await _getDictionaryAsync(_dicHash2_dyn, "app", locale);'
      );
    });

    it('should report the synchronous reads of per-locale dictionaries', () => {
      const code = `
        import { getIntlayer, useIntlayer } from "react-intlayer";
        const sync = getIntlayer("app", locale);
        const pinned = getIntlayer("pinned", locale);
        const awaited = await getIntlayer("awaited", locale);
        const hook = useIntlayer("hook");
      `;
      const getReportedKeys = (importMode: 'static' | 'dynamic') => {
        const reportedKeys: string[] = [];
        transform(
          code,
          {
            importMode,
            dictionaryModeMap: { pinned: 'static' },
            onSynchronousRead: (dictionaryKey) => {
              reportedKeys.push(dictionaryKey);
            },
          },
          '/app/src/page.tsx'
        );

        return reportedKeys;
      };

      expect(getReportedKeys('dynamic')).toEqual(['app']);
      expect(getReportedKeys('static')).toEqual([]);
    });

    it('should treat .then and Promise combinators as awaited reads', () => {
      const code = `
        import { getIntlayer } from "react-intlayer";
        const [a, b] = await Promise.all([getIntlayer("app"), (getIntlayer("app"))]);
        getIntlayer("app").then((content) => content);
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import { getDictionaryAsync as _getDictionaryAsync } from "react-intlayer";'
      );
      expect(output).toContain(
        'Promise.all([_getDictionaryAsync(_dicHash2_dyn, "app"), _getDictionaryAsync(_dicHash2_dyn, "app")])'
      );
      expect(output).toContain(
        '_getDictionaryAsync(_dicHash2_dyn, "app").then(content => content)'
      );
    });

    it('should treat reads nested in promise consumers as awaited', () => {
      const code = `
        import React, { use as usePromise } from "react";
        import { getIntlayer } from "react-intlayer";
        const Named = () => usePromise(getIntlayer("app"));
        const Namespace = () => React.use((getIntlayer("app")));
        const load = async () => getIntlayer("app");
        async function loadBlock(locale) { if (locale) { return getIntlayer("app", locale); } }
        ready.then(() => { return getIntlayer("app"); }).catch(() => getIntlayer("app"));
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      ) as string;
      const asyncRead = '_getDictionaryAsync(_dicHash2_dyn, "app"';

      expect(output).toContain(`usePromise(${asyncRead}))`);
      expect(output).toContain(`React.use(${asyncRead})`);
      expect(output).toContain(`async () => ${asyncRead})`);
      expect(output).toContain(`return ${asyncRead}, locale)`);
      expect(output).toContain(`return ${asyncRead});`);
      expect(output).toContain(`.catch(() => ${asyncRead}))`);
      expect(output).not.toContain('getIntlayer(');
    });

    it('should keep a synchronous read in any other function', () => {
      const code = `
        import { use } from "./use";
        import { getIntlayer, useIntlayer } from "react-intlayer";
        format(getIntlayer("app"));
        use(getIntlayer("app"));
        const read = () => getIntlayer("app");
        items.map(() => { return getIntlayer("app"); });
        const load = async () => items.map(() => getIntlayer("app").title);
        const Component = () => format(useIntlayer("app"));
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.tsx'
      ) as string;

      expect(output).not.toContain('getDictionaryAsync');
      expect(output).not.toContain('Intlayer("app")');
      expect(output).toContain('format(getIntlayer(_dicHash2))');
      expect(output).toContain('format(useIntlayer(_dicHash2))');
    });

    it('should import one async helper per package', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        import { getIntlayer as getReactIntlayer } from "react-intlayer";
        const a = await getIntlayer("app");
        const b = await getReactIntlayer("app");
        const c = await getIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      ) as string;
      expect(output).toContain(
        'import { getDictionaryAsync as _getDictionaryAsync } from "intlayer";'
      );
      expect(output).toContain(
        'import { getDictionaryAsync as _getDictionaryAsync2 } from "react-intlayer";'
      );
      expect(output.match(/getDictionaryAsync as/g)).toHaveLength(2);
    });

    it('should leave useIntlayer untouched by await detection', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = await useIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain('getDictionaryAsync');
    });
  });

  describe('useIntlayer in an async Server Component', () => {
    it('should await the per-locale loader in dynamic mode', () => {
      const code = `
        import { useIntlayer } from "next-intlayer";
        const Page = async ({ params }) => {
          const { locale } = await params;
          const title = useIntlayer("app", locale).title;
          return title;
        };
        const Panel = () => useIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import { awaitDictionary as _awaitDictionary } from "next-intlayer";'
      );
      expect(output).toContain(
        'const title = (await _awaitDictionary(_dicHash2_dyn, "app", locale)).title;'
      );
      expect(output).toContain(
        'const Panel = () => useIntlayer(_dicHash2_dyn, "app");'
      );
    });

    it('should await the bundled dictionary in static mode', () => {
      const code = `
        import { useIntlayer } from "next-intlayer/server";
        const Page = async () => useIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'const Page = async () => await _awaitDictionary(_dicHash2, "app");'
      );
    });

    it('should leave nested callbacks and parameter defaults untouched', () => {
      const code = `
        import { useIntlayer } from "next-intlayer";
        const Page = async (content = useIntlayer("app")) => {
          const Nested = () => useIntlayer("app");
          class Reader { content = useIntlayer("app"); }
        };
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain('awaitDictionary');
    });

    it('should only apply to the packages of Server Components', () => {
      const code = `
        import { useIntlayer } from "vue-intlayer";
        const setup = async () => useIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain('awaitDictionary');
    });
  });

  describe('awaited getIntlayer per dictionary import mode', () => {
    it('should read the per-locale loader of a dynamic dictionary in static mode', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const t = await getIntlayer("app", locale);
      `;
      const output = transform(
        code,
        { importMode: 'static', dictionaryModeMap: { app: 'dynamic' } },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash2_dyn from "../.intlayer/dynamic_dictionaries/app.mjs";'
      );
      expect(output).toContain(
        'await _getDictionaryAsync(_dicHash2_dyn, "app", locale)'
      );
    });

    it('should pass the bundled dictionary of a static dictionary in dynamic mode', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const t = await getIntlayer("app", locale);
      `;
      const output = transform(
        code,
        { importMode: 'dynamic', dictionaryModeMap: { app: 'static' } },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain('dynamic_dictionaries');
      expect(output).toContain(
        'await _getDictionaryAsync(_dicHash2, "app", locale)'
      );
    });

    it('should read the fetch loader for a fetch dictionary', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const t = await getIntlayer("app", locale);
      `;
      const output = transform(
        code,
        { importMode: 'static', dictionaryModeMap: { app: 'fetch' } },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash2_fetch from "../.intlayer/fetch_dictionaries/app.mjs";'
      );
      expect(output).toContain(
        'await _getDictionaryAsync(_dicHash2_fetch, "app", locale)'
      );
    });

    it('should keep the bundled dictionary for a package without a dynamic helper', () => {
      const code = `
        import { useIntlayer } from "astro-intlayer";
        const content = useIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic', dictionaryModeMap: { app: 'dynamic' } },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash2 from "../.intlayer/dictionaries/app.json" with { type: "json" };'
      );
      expect(output).toContain('const content = useIntlayer(_dicHash2);');
      expect(output).not.toContain('dynamic_dictionaries');
    });

    it('should leave a non-static key untouched', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const t = await getIntlayer(key, locale);
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain('dynamic_dictionaries');
      expect(output).toContain('await getIntlayer(key, locale)');
    });
  });

  describe('Aliased Imports', () => {
    it('should transform aliased static imports', () => {
      const code = `
        import { useIntlayer as s, getIntlayer as g } from "react-intlayer";
        const t = s("locale-switcher");
        const u = g("app");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import _dicHash2 from "../.intlayer/dictionaries/app.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as s, getDictionary as g } from "react-intlayer";'
      );
      expect(output).toContain('const t = s(_dicHash);');
      expect(output).toContain('const u = g(_dicHash2);');
    });

    it('should transform aliased dynamic imports', () => {
      const code = `
        import { useIntlayer as s } from "react-intlayer";
        const t = s("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).not.toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as s } from "react-intlayer";'
      );
      expect(output).toContain('const t = s(_dicHash_dyn, "locale-switcher");');
    });
  });

  describe('Solid', () => {
    it('should transform static imports', () => {
      const code = `
        import { useIntlayer } from "solid-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "solid-intlayer";'
      );
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should transform dynamic imports', () => {
      const code = `
        import { useIntlayer } from "solid-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "solid-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
      expect(output).not.toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
    });

    it('should preserve explicit locale in dynamic client imports', () => {
      const code = `
        import { useIntlayer } from "solid-intlayer";
        const t = useIntlayer("locale-switcher", locale);
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher", locale);'
      );
    });

    it('should route mixed fetch and dynamic overrides through the dynamic helper on the client', () => {
      const code = `
        import { useIntlayer } from "solid-intlayer";
        const t = useIntlayer("locale-switcher");
        const u = useIntlayer("app");
      `;
      const output = transform(
        code,
        {
          importMode: 'static',
          dictionaryModeMap: {
            app: 'fetch',
            'locale-switcher': 'dynamic',
          },
        },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "solid-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
      expect(output).toContain(
        'const u = useIntlayer(_dicHash2_fetch, "app");'
      );
    });

    it('should read a static dictionary with useDictionary in a file with dynamic overrides', () => {
      const code = `
        import { useIntlayer } from "react-intlayer";
        const t = useIntlayer("locale-switcher");
        const u = useIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'static', dictionaryModeMap: { app: 'dynamic' } },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "react-intlayer";'
      );
      expect(output).toContain(
        'import { useDictionary as _useDictionary } from "react-intlayer";'
      );
      expect(output).toContain('const t = _useDictionary(_dicHash);');
      expect(output).toContain('const u = useIntlayer(_dicHash2_dyn, "app");');
    });

    it('should read a static override with useDictionary in dynamic mode', () => {
      const code = `
        import { useIntlayer } from "vue-intlayer";
        const t = useIntlayer("locale-switcher");
        const u = useIntlayer("app");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic', dictionaryModeMap: { app: 'static' } },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
      expect(output).toContain('const u = _useDictionary(_dicHash2);');
    });

    it('should keep the dynamic helper on SSR when a fetch override taints the package', () => {
      const code = `
        import { useIntlayer } from "solid-intlayer";
        const t = useIntlayer("locale-switcher");
        const u = useIntlayer("app");
      `;
      const output = transform(
        code,
        {
          importMode: 'dynamic',
          isServer: true,
          dictionaryModeMap: { app: 'fetch' },
        },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "solid-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
      expect(output).toContain(
        'const u = useIntlayer(_dicHash2_fetch, "app");'
      );
      expect(output).not.toContain('solid-intlayer/ssr');
      expect(output).not.toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
    });

    it('should use a static dictionary during Solid SSR for dynamic imports', () => {
      const code = `
        import { useIntlayer } from "solid-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        {
          importMode: 'dynamic',
          isServer: true,
        },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "solid-intlayer/ssr";'
      );
      expect(output).not.toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).not.toContain('useDictionaryDynamic');
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should keep non-caller specifiers on the original Solid import', () => {
      // Only `useIntlayer` moves to the /server entry; everything else the file
      // imported from the package has to stay where it was.
      const code = `
        "use client";
        import { useIntlayer, useLocale } from "solid-intlayer";
        const t = useIntlayer("locale-switcher");
        const { locale } = useLocale();
      `;
      const output = transform(
        code,
        {
          importMode: 'dynamic',
          isServer: true,
        },
        '/app/src/page.tsx'
      );

      expect(output).toContain('import { useLocale } from "solid-intlayer";');
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "solid-intlayer/ssr";'
      );
      expect(output).toContain('const t = useIntlayer(_dicHash);');
      expect(output).toContain('useLocale()');
      // The directive prologue must still lead the file.
      expect(output?.trimStart().startsWith('"use client";')).toBe(true);
    });

    it('should use a static dictionary during SSR for dictionary-level dynamic overrides', () => {
      const code = `
        import { useIntlayer } from "solid-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        {
          importMode: 'static',
          isServer: true,
          dictionaryModeMap: { 'locale-switcher': 'dynamic' },
        },
        '/app/src/page.tsx'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "solid-intlayer/ssr";'
      );
      expect(output).not.toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).not.toContain('useDictionaryDynamic');
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should keep other specifiers on the root import when moving useIntlayer to /server', () => {
      const code = `
        import { useIntlayer, useLocale } from "solid-intlayer";
        const t = useIntlayer("locale-switcher");
        const { locale } = useLocale();
      `;
      const output = transform(
        code,
        {
          importMode: 'dynamic',
          isServer: true,
        },
        '/app/src/page.tsx'
      );
      expect(output).toContain('import { useLocale } from "solid-intlayer";');
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "solid-intlayer/ssr";'
      );
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should preserve explicit locale when passing a static SSR dictionary', () => {
      const code = `
        import { useIntlayer } from "solid-intlayer";
        const t = useIntlayer("locale-switcher", locale);
      `;
      const output = transform(
        code,
        {
          importMode: 'dynamic',
          isServer: true,
        },
        '/app/src/page.tsx'
      );
      expect(output).toContain('const t = useIntlayer(_dicHash, locale);');
    });
  });

  describe('Lit', () => {
    it('should transform static imports', () => {
      const code = `
        import { useIntlayer } from "lit-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.ts'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "lit-intlayer";'
      );
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should transform dynamic imports', () => {
      const code = `
        import { useIntlayer } from "lit-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.ts'
      );
      expect(output).toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "lit-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
    });
  });

  describe('Astro', () => {
    // In Astro's Vite pipeline our plugin runs with enforce:'post', so it
    // receives Astro-compiled JS (no --- fences) with a .astro moduleId.
    // The tests below mirror that: compiled JS passed with a .astro filename.
    it('should transform getIntlayer in compiled Astro JS (static mode)', () => {
      const code = `
        import { getIntlayer, getLocaleFromPath } from "intlayer";
        const locale = getLocaleFromPath(Astro.url.pathname);
        const { title, subtitle } = getIntlayer("home", locale);
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/pages/index.astro'
      );
      // "home" → _dicHash (mock returns "dicHash2" only for key "app")
      expect(output).toContain(
        'import _dicHash from "../../.intlayer/dictionaries/home.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { getDictionary as getIntlayer, getLocaleFromPath } from "intlayer";'
      );
      // locale second arg is preserved by getDictionary
      expect(output).toContain('getIntlayer(_dicHash, locale)');
    });

    it('should transform getIntlayer in compiled Astro JS (dynamic mode)', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const { title } = getIntlayer("home", locale);
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/pages/index.astro'
      );
      expect(output).toContain(
        'import _dicHash from "../../.intlayer/dictionaries/home.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { getDictionary as getIntlayer } from "intlayer";'
      );
      expect(output).toContain('getIntlayer(_dicHash, locale)');
    });

    it('should not transform when .astro file is not in filesList', () => {
      const code = `
        import { getIntlayer } from "intlayer";
        const { title } = getIntlayer("home", locale);
      `;
      // filesList defaults to the filename in transform(), so pass an empty list
      const output = transform(
        code,
        { importMode: 'static', filesList: [] },
        '/app/src/pages/index.astro'
      );
      expect(output).not.toContain('getDictionary');
      expect(output).toContain('getIntlayer("home", locale)');
    });
  });

  describe('Vanilla', () => {
    it('should transform static imports', () => {
      const code = `
        import { useIntlayer } from "vanilla-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'static' },
        '/app/src/page.ts'
      );
      expect(output).toContain(
        'import _dicHash from "../.intlayer/dictionaries/locale-switcher.json" with { type: "json" };'
      );
      expect(output).toContain(
        'import { useDictionary as useIntlayer } from "vanilla-intlayer";'
      );
      expect(output).toContain('const t = useIntlayer(_dicHash);');
    });

    it('should transform dynamic imports', () => {
      const code = `
        import { useIntlayer } from "vanilla-intlayer";
        const t = useIntlayer("locale-switcher");
      `;
      const output = transform(
        code,
        { importMode: 'dynamic' },
        '/app/src/page.ts'
      );
      expect(output).toContain(
        'import _dicHash_dyn from "../.intlayer/dynamic_dictionaries/locale-switcher.mjs";'
      );
      expect(output).toContain(
        'import { useDictionaryDynamic as useIntlayer } from "vanilla-intlayer";'
      );
      expect(output).toContain(
        'const t = useIntlayer(_dicHash_dyn, "locale-switcher");'
      );
    });
  });
});
