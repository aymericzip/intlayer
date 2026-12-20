import { dirname, relative } from 'node:path';
import {
  addDynamicEntryAwait,
  DYNAMIC_ENTRY_PATTERN,
} from '@intlayer/config/dictionaryPreload';
import { normalizePath } from '@intlayer/config/utils';

/**
 * Options of the loader. Turbopack serialises them to JSON, so they stay plain
 * values.
 */
export type IntlayerDynamicEntryLoaderOptions = {
  /** Absolute path of the `react-intlayer/dynamic-entry` ESM build. */
  runtimePath: string;
};

/**
 * Structural view of the loader context, limited to what this loader uses —
 * shared by webpack and Turbopack's webpack-loader compatibility layer.
 */
type DynamicEntryLoaderContext = {
  /** Absolute path of the file being compiled. */
  resourcePath: string;
  /** webpack 5 / Turbopack accessor for the loader options. */
  getOptions: () => IntlayerDynamicEntryLoaderOptions;
};

/**
 * Specifier of `runtimePath` relative to the importing file. An absolute path
 * is not portable across bundlers (Turbopack reads a leading `/` as the
 * project root) nor across platforms.
 */
const getRelativeSpecifier = (
  fromFile: string,
  runtimePath: string
): string => {
  const relativePath = normalizePath(relative(dirname(fromFile), runtimePath));

  return relativePath.startsWith('.') ? relativePath : `./${relativePath}`;
};

/**
 * Makes a generated `.intlayer/dynamic_dictionary/<key>.mjs` entry point wait
 * for the browsing locale's chunk before it finishes evaluating, in the
 * browser bundle only.
 *
 * React Server Components treat a client component whose module is async as
 * not loaded yet: the navigation waits for it — starting on `<Link>` prefetch —
 * instead of rendering it and suspending. The component then reads its
 * dictionary synchronously, so no Suspense fallback is committed. A chunk the
 * server streamed with the HTML resolves the module at once.
 *
 * Any other module, or an entry point of unexpected shape, is left untouched.
 */
const intlayerDynamicEntryLoader = function (
  this: DynamicEntryLoaderContext,
  source: string
): string {
  const { runtimePath } = this.getOptions();
  const key = normalizePath(this.resourcePath).match(DYNAMIC_ENTRY_PATTERN)
    ?.groups?.key;

  if (!key || !runtimePath) return source;

  return (
    addDynamicEntryAwait(
      source,
      getRelativeSpecifier(this.resourcePath, runtimePath),
      key
    ).code ?? source
  );
};

export default intlayerDynamicEntryLoader;
