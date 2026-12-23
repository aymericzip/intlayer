import { dirname, resolve } from 'node:path';
import {
  DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER,
  PRELOADED_DYNAMIC_KEY,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from './defaultValues/dictionary';
import { escapeRegExp } from './utils/escapeRegExp';

/**
 * Matches a generated dynamic entry point, whose layout is
 * `<dynamicDictionariesDir>/<key>.mjs`. The per-locale JSON chunks it imports
 * live one directory deeper, under `json/`, and are deliberately excluded.
 */
export const DYNAMIC_ENTRY_PATTERN = /\/(?<key>[^/]+)\.mjs$/;

/**
 * Builds a filter matching only the generated dynamic entry points, for
 * bundlers whose load hook is selected by a regular expression over the raw
 * file path (esbuild).
 *
 * A hook registered on every `.mjs` would call back into JavaScript for each
 * such file in the build, `node_modules` included, so the filter is anchored on
 * the dictionaries directory name. It matches both path separators because
 * esbuild tests the platform path, which is backslash-separated on Windows —
 * the directory name itself never contains one.
 *
 * The name alone is not proof of location, so the callback must still confirm
 * the full path lies inside `dynamicDictionariesDir`.
 *
 * @param dynamicDictionariesDir - Absolute dictionaries root, any separator.
 */
export const createDynamicEntryFilter = (
  dynamicDictionariesDir: string
): RegExp => {
  const directoryName =
    dynamicDictionariesDir.split(/[\\/]/).filter(Boolean).pop() ?? '';

  return new RegExp(
    `[\\\\/]${escapeRegExp(directoryName)}[\\\\/][^\\\\/]+\\.mjs$`
  );
};

/**
 * Specifier of the module the injected preamble reads the locale from, as the
 * bundler plugins are expected to resolve it.
 *
 * Never emitted as-is: a generated entry point lives in the *application's*
 * `.intlayer` directory, and an application depends on `intlayer` and its
 * framework binding — not on `@intlayer/core` — so a bare specifier would
 * resolve from a directory where the package is absent, or, worse, silently
 * hit an unrelated copy hoisted higher up the tree.
 */
export const PRELOAD_MODULE_SPECIFIER = '@intlayer/core/localization';

/** Package and subpath {@link PRELOAD_MODULE_SPECIFIER} is composed of. */
const PRELOAD_PACKAGE_NAME = '@intlayer/core';
const PRELOAD_PACKAGE_SUBPATH = './localization';

/** The subset of a `package.json` this resolution reads. */
type PackageManifest = {
  exports?: Record<string, { import?: string } | string | undefined>;
};

/**
 * Resolves {@link PRELOAD_MODULE_SPECIFIER} to an absolute id the injected
 * preamble can import, from a package that actually depends on it.
 *
 * Deliberately not `require.resolve(PRELOAD_MODULE_SPECIFIER)`: that applies
 * the `require` condition and lands on the package's CommonJS build, which the
 * preamble would then pull into a *browser* bundle behind a CommonJS interop
 * wrapper — a second copy of the module alongside the ESM one the application
 * already imports, each with its own memoized locale. The manifest is resolved
 * instead (a condition-free subpath) and its `import` entry read directly.
 *
 * @param requireFn - `require`, or `createRequire(import.meta.url)`, from the
 *   plugin package.
 * @returns Absolute path to the ESM build, falling back to whatever the
 *   standard resolution yields if the package ever stops publishing one.
 */
export const resolvePreloadModuleId = (requireFn: NodeRequire): string =>
  resolvePackageEsmEntry(
    requireFn,
    PRELOAD_PACKAGE_NAME,
    PRELOAD_PACKAGE_SUBPATH
  );

/**
 * Same as {@link resolvePreloadModuleId}, for the module the preload runtime
 * resolves collection and variant reads with.
 *
 * @param requireFn - `require` of a package depending on `@intlayer/core`.
 */
export const resolveDynamicReadModuleId = (requireFn: NodeRequire): string =>
  resolvePackageEsmEntry(
    requireFn,
    PRELOAD_PACKAGE_NAME,
    './dictionaryManipulator'
  );

/**
 * Resolves a package subpath to the absolute path of its ESM build, reading
 * the manifest's `import` entry rather than letting `require.resolve` pick the
 * CommonJS one (see {@link resolvePreloadModuleId}).
 *
 * @param requireFn - `require` of a package that depends on `packageName`.
 * @param packageName - Package to resolve, e.g. `react-intlayer`.
 * @param subpath - Export subpath, e.g. `./dynamic-entry`.
 * @returns Absolute path to the ESM build, falling back to the standard
 *   resolution when the manifest publishes none.
 */
export const resolvePackageEsmEntry = (
  requireFn: NodeJS.Require,
  packageName: string,
  subpath: string
): string => {
  const manifestPath = requireFn.resolve(`${packageName}/package.json`);
  const manifest = requireFn(manifestPath) as PackageManifest;
  const subpathExport = manifest.exports?.[subpath];

  const esmEntry =
    typeof subpathExport === 'string' ? subpathExport : subpathExport?.import;

  if (!esmEntry) {
    return requireFn.resolve(`${packageName}${subpath.slice(1)}`);
  }

  return resolve(dirname(manifestPath), esmEntry);
};

/**
 * Builds the import the injected preamble relies on, hoisted ahead of the
 * generated source.
 *
 * @param preloadModuleId - Specifier resolving to {@link PRELOAD_MODULE_SPECIFIER}
 *   from the plugin package, which does depend on it.
 */
const buildPreloadImport = (preloadModuleId: string): string =>
  `import { getPreloadLocale as __intlayerGetPreloadLocale } from '${preloadModuleId}';\n`;

/**
 * Preamble appended to a generated dynamic entry point.
 *
 * The load is started while the entry point evaluates, but is deliberately
 * *not* awaited at the top level. Awaiting would make the entry point an async
 * module, which delays the resolution of every chunk that statically imports
 * it — including the chunks behind a `React.lazy` boundary. A boundary whose
 * module resolves that late during hydration stays on its fallback for good:
 * the framework has already swapped the server markup for the pending state and
 * does not retry, so the section never appears. Starting the request here and
 * letting the reader pick the result up keeps the whole benefit of the early
 * fetch without ever holding up module evaluation.
 *
 * The gain is in *when* the request starts: it leaves as soon as the chunk that
 * needs the dictionary is evaluated — on a router's `import()` of a route,
 * including a preload on hover — rather than once the consuming component
 * renders. By the time the reader runs, the marker is usually already set and
 * the read is synchronous, so no loading state is revealed.
 *
 * Only the resolved locale is requested, so a page still downloads exactly the
 * language it renders.
 *
 * A failed load is swallowed: leaving the marker unset drops the read back onto
 * the asynchronous path, where the existing loading state surfaces the error.
 *
 */
const PRELOAD_PREAMBLE = [
  '',
  'const __intlayerLocale = __intlayerGetPreloadLocale();',
  `const __intlayerLoader = ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}[__intlayerLocale];`,
  "if (typeof window !== 'undefined' && typeof __intlayerLoader === 'function') {",
  '  const __intlayerLoad = __intlayerLoader();',
  '  // A read made while the preload is pending shares its request',
  '  const __intlayerSharedLoader = () => __intlayerLoad;',
  `  ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}[__intlayerLocale] = __intlayerSharedLoader;`,
  '  __intlayerLoad.then((dictionary) => {',
  `    ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}['${PRELOADED_DYNAMIC_KEY}'] = { locale: __intlayerLocale, dictionary };`,
  '  }, () => undefined).finally(() => {',
  `    if (${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}[__intlayerLocale] === __intlayerSharedLoader) {`,
  `      ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}[__intlayerLocale] = __intlayerLoader;`,
  '    }',
  '  });',
  '}',
  '',
].join('\n');

/** Why a generated entry point was left untransformed. */
export type PreloadSkipReason = 'qualified' | 'unrecognized-shape';

export type PreloadTransformResult =
  | { code: string; skipped?: undefined }
  | { code?: undefined; skipped: PreloadSkipReason };

/**
 * Adds the browsing-locale preload to a generated dynamic entry point.
 *
 * Bundler-agnostic on purpose: the Vite plugin and the esbuild plugin apply the
 * identical transform, and keeping one implementation means the emitted shape
 * cannot drift between them. The caller decides *which* modules to hand over
 * (the id is matched against the dynamic dictionaries directory) and how to
 * report a skip.
 *
 * @param code - Source of the generated `<key>.mjs` entry point.
 * @param preloadModuleId - Specifier the preamble imports the locale resolver
 *   from, already resolved against the plugin package.
 * @param runtimeId - Production runtime that tracks the owning chunk, when available.
 * @param isRemote - Whether the loaders request a live server (`fetch` mode):
 *   the page's first render never waits for those (`awaitStartupDictionaries`).
 * @returns The transformed source, or the reason it was left alone.
 */
export const addDynamicEntryPreload = (
  code: string,
  preloadModuleId: string,
  runtimeId?: string,
  isRemote = false
): PreloadTransformResult => {
  // Qualified entry points (collections, variants) expose a nested tree of
  // loaders per locale rather than one loader, so preloading them would have to
  // guess which coordinate the call site targets — and would fetch every chunk
  // to avoid guessing wrong.
  if (code.includes(QUALIFIER_DYNAMIC_TYPES_KEY)) {
    return { skipped: 'qualified' };
  }

  // The preamble mutates the generated binding; if the code generator ever
  // stops emitting it, skipping keeps the build correct (and merely
  // unoptimized) instead of emitting a reference error.
  if (!code.includes(`const ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER} =`)) {
    return { skipped: 'unrecognized-shape' };
  }

  if (runtimeId) {
    return {
      code: [
        `import { registerDictionaryPreload as __intlayerRegister } from ${JSON.stringify(runtimeId)};`,
        code,
        `__intlayerRegister(import.meta.url, ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}${isRemote ? ', true' : ''});`,
        '',
      ].join('\n'),
    };
  }

  return {
    code: buildPreloadImport(preloadModuleId) + code + PRELOAD_PREAMBLE,
  };
};

/**
 * Makes a generated dynamic entry point wait for the browsing locale's chunk
 * before it finishes evaluating, through `awaitDynamicEntry(loaderMap, key)`
 * exported by `runtimeId`.
 *
 * Meant for bundles whose framework treats a pending async module as "not
 * loaded yet" rather than as a render that suspends: React Server Components
 * (Next.js) wait for a client component's async module before rendering it,
 * and start it on prefetch. The component then reads the dictionary
 * synchronously and no Suspense fallback is shown. The runtime resolves at once
 * when the chunk is already available (transferred with the HTML, or loaded).
 *
 * Unlike {@link addDynamicEntryPreload}, this awaits at the top level: apply
 * it only to the browser bundle of such a framework, never to a `React.lazy`
 * based router, where a late module strands the boundary (see the preamble).
 *
 * A qualified entry point (collection, variant) awaits nothing, since its
 * chunk depends on the call-site selector, but still calls the runtime: it is
 * what reads the chunks the server streamed with the HTML. A bare import would
 * be dropped, the runtime's package being free of side effects.
 *
 * @param code - Source of the generated `<key>.mjs` entry point.
 * @param runtimeSpecifier - Specifier of the runtime, as the importer resolves it.
 * @param key - Dictionary key of the entry point.
 * @returns The transformed source, or the reason it was left alone.
 */
export const addDynamicEntryAwait = (
  code: string,
  runtimeSpecifier: string,
  key: string
): PreloadTransformResult => {
  if (!code.includes(`const ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER} =`)) {
    return { skipped: 'unrecognized-shape' };
  }

  const awaitKeyword = code.includes(QUALIFIER_DYNAMIC_TYPES_KEY)
    ? ''
    : 'await ';

  return {
    code: [
      `import { awaitDynamicEntry as __intlayerAwaitDynamicEntry } from ${JSON.stringify(runtimeSpecifier)};`,
      code,
      `${awaitKeyword}__intlayerAwaitDynamicEntry(${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}, ${JSON.stringify(key)});`,
      '',
    ].join('\n'),
  };
};

/**
 * Chunks a wrapped `import()`'s target loads dictionaries from, as the build
 * injects them: the URL the paths are relative to (the importing chunk's
 * `import.meta.url`), the importing chunk's path table (shared by all its
 * imports), then indexes into it — the dictionary chunks to request per
 * locale, and the chunks whose entry points the target evaluates.
 */
export type DictionaryChunkDependencies = [
  baseUrl: string,
  chunkPaths: readonly string[],
  chunkIndexesByLocale: Record<string, number[]>,
  entryChunkIndexes: number[],
];

/**
 * Generates the client runtime shared by production Vite entry points and
 * their consumers. Imports wait for the dictionaries registered by their
 * static dependencies, even when an earlier hover already started the loads.
 *
 * `awaitStartupDictionaries` does the same for the page's entry module: it
 * settles once the entry points evaluated so far hold the browsing locale.
 * Entry points of the `fetch` mode are left out, since a slow or unreachable
 * server would hold up the whole page. It also hands a binding the same loads
 * for a locale switch (`setDictionaryLocaleLoader`). It does nothing until
 * `enableStartupLoads` runs: only the bindings that need the wait call it, so
 * the others leave its code out of their bundle.
 *
 * `registerDictionaryReadPreload` preloads what one call site reads of a
 * collection or a variant, when the build knows its selector. Each loader
 * keeps its chunk (`loader.loaded`), which the read then returns at once.
 *
 * @param preloadModuleId - Id of the locale resolver (`PRELOAD_MODULE_SPECIFIER`).
 * @param dynamicReadModuleId - Id of `@intlayer/core/dictionaryManipulator`,
 *   dropped from the bundle when no read is registered.
 */
export const buildDictionaryPreloadRuntime = (
  preloadModuleId: string,
  dynamicReadModuleId: string
): string => `import { getPreloadLocale } from ${JSON.stringify(preloadModuleId)};
import { getDynamicChunks, resolveDictionaryRead, setDictionaryLocaleLoader } from ${JSON.stringify(dynamicReadModuleId)};

const entriesByChunkUrl = new Map();
const requestedChunkUrls = new Set();
const bundledEntries = [];

const loadBundledEntries = (locale) => {
  const pending = bundledEntries.map((preload) => preload(locale)).filter(Boolean);
  if (pending.length) return Promise.all(pending);
};

let loadStartupDictionaries;

export const awaitStartupDictionaries = () => loadStartupDictionaries?.();

export const enableStartupLoads = () => {
  loadStartupDictionaries = () => {
    setDictionaryLocaleLoader(loadBundledEntries);
    return loadBundledEntries(getPreloadLocale());
  };
};

const registerPreload = (chunkUrl, preload) => {
  const entries = entriesByChunkUrl.get(chunkUrl);
  if (entries) entries.push(preload);
  else entriesByChunkUrl.set(chunkUrl, [preload]);
  preload(getPreloadLocale());
};

export const registerDictionaryPreload = (chunkUrl, loaderMap, isRemote) => {
  if (typeof window === 'undefined') return;
  const pendingByLocale = new Map();
  let requestedLocale;

  const preload = (locale) => {
    requestedLocale = locale;
    if (loaderMap['${PRELOADED_DYNAMIC_KEY}']?.locale === locale) return;
    const pending = pendingByLocale.get(locale);
    if (pending) return pending;
    const loader = loaderMap[locale];
    if (typeof loader !== 'function') return;

    const load = loader();
    // A read made while the preload is pending shares its request
    const sharedLoader = () => load;
    loaderMap[locale] = sharedLoader;

    const promise = load.then((dictionary) => {
      if (locale === requestedLocale) {
        loaderMap['${PRELOADED_DYNAMIC_KEY}'] = { locale, dictionary };
      }
    }, () => undefined).finally(() => {
      pendingByLocale.delete(locale);
      if (loaderMap[locale] === sharedLoader) loaderMap[locale] = loader;
    });
    pendingByLocale.set(locale, promise);
    return promise;
  };

  registerPreload(chunkUrl, preload);
  if (!isRemote) bundledEntries.push(preload);
};

export const registerDictionaryReadPreload = (chunkUrl, loaderMap, dictionaryKey, localeOrSelector) => {
  if (typeof window === 'undefined') return;

  const preload = (contextLocale) => {
    const { locale, selector } = resolveDictionaryRead({ localeOrSelector, contextLocale, dictionaryKey });
    const pending = getDynamicChunks(loaderMap, dictionaryKey, locale, selector)
      .filter((chunk) => !chunk.preloaded)
      .map(({ loader }) => loader().then((dictionary) => { loader.loaded = dictionary; }, () => undefined));

    if (pending.length) return Promise.all(pending);
  };

  registerPreload(chunkUrl, preload);
  bundledEntries.push(preload);
};

export const awaitDictionaryPreloads = (modulePromise, dependencies) => {
  if (!dependencies || typeof document === 'undefined') return modulePromise;
  const [baseUrl, chunkPaths, chunkIndexesByLocale, entryChunkIndexes] = dependencies;
  const toChunkUrl = (chunkIndex) => new URL(chunkPaths[chunkIndex], baseUrl).href;
  for (const chunkIndex of chunkIndexesByLocale[getPreloadLocale(true)] || []) {
    const chunkUrl = toChunkUrl(chunkIndex);
    if (requestedChunkUrls.has(chunkUrl)) continue;
    requestedChunkUrls.add(chunkUrl);
    const link = document.createElement('link');
    link.rel = 'modulepreload';
    link.crossOrigin = '';
    link.href = chunkUrl;
    document.head.appendChild(link);
  }

  if (entryChunkIndexes.length === 0) return modulePromise;
  return modulePromise.then((importedModule) => {
    const preloads = [];
    const currentLocale = getPreloadLocale(true);
    for (const chunkIndex of entryChunkIndexes) {
      const entries = entriesByChunkUrl.get(toChunkUrl(chunkIndex));
      for (const preload of entries || []) {
        const pending = preload(currentLocale);
        if (pending) preloads.push(pending);
      }
    }
    return preloads.length ? Promise.all(preloads).then(() => importedModule) : importedModule;
  });
};
`;
