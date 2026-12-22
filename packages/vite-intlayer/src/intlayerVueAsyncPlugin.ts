import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { PluginOption } from 'vite';

/** The `useIntlayer('key')` calls the plugin prefixes with `await`. */
const AWAITED_CALL_REGEX = /(?:\s+|=\s*)useIntlayer\s*\(\s*(['"`])([^'"`]+)\1/g;

/**
 * Dictionary keys a `.vue` source reads through a `useIntlayer` call this
 * plugin awaits. Vue compiles that `await` into `withAsyncContext(...)`, which
 * hides the destructuring from the field-rename pass: these dictionaries must
 * keep their field names, or the minified chunk no longer matches the reads.
 */
export const getAwaitedVueDictionaryKeys = (code: string): string[] =>
  Array.from(code.matchAll(AWAITED_CALL_REGEX), (match) => match[2]!);

export const intlayerVueAsyncPlugin = (
  configuration: IntlayerConfig,
  filesList: string[]
): PluginOption => {
  const { optimize } = configuration.build;
  const normalizedFilesList = filesList.map(normalizePath);
  const importMode = configuration.dictionary?.importMode;

  return {
    /**
     * On vue, we pre-insert the 'await' to the useIntlayer call
     * It will trigger the transformation of the async call by the vue compiler
     *
     * Then the second plugin will make the second transformation to replace the useIntlayer call by the useDictionaryDynamic call
     */
    name: 'vite-intlayer-simple-transform',
    enforce: 'pre', // Run before Vue so Vue sees the 'await'
    apply: (_config, env) => {
      // Only apply babel plugin if optimize is enabled

      const isBuild = env.command === 'build';
      const isEnabled =
        (optimize === undefined && isBuild) || optimize === true;
      const isAsync = importMode === 'dynamic' || importMode === 'fetch';

      return isEnabled && isAsync;
    },

    transform(code, id) {
      // Only process .vue files
      // The await injection is only needed for Vue to trigger async component compilation
      if (!id.endsWith('.vue')) return null;

      /**
       * Transform file as
       * .../HelloWorld.vue?vue&type=script&setup=true&lang.ts
       * Into
       * .../HelloWorld.vue
       *
       * Prevention for virtual file
       */
      const filename = normalizePath(id.split('?', 1)[0] ?? id);

      if (!normalizedFilesList.includes(filename)) return null;

      // Check if the file actually uses the composable to avoid unnecessary work
      if (!code.includes('useIntlayer')) return null;

      // Add 'await' to the function call
      //    Matches: useIntlayer(args) -> await useIntlayer(args)
      //    Skips a call already awaited: Vue would nest two `withAsyncContext`
      //    Note: Since we aliased the import above, 'useIntlayer' now refers to 'useDictionaryAsync'
      const transformedCode = code.replace(
        /(?<!\bawait\s*)(\s+|=\s*)useIntlayer\s*\(/g,
        '$1await useIntlayer('
      );

      return {
        code: transformedCode,
        map: null, // Simple string replace doesn't strictly need a sourcemap for this case
      };
    },
  };
};
