import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DYNAMIC_DICTIONARIES_JSON_SUBDIR } from '@intlayer/config/defaultValues';
import { colorizeNumber, getAppLogger } from '@intlayer/config/logger';
import {
  collectQualifiedLeaves,
  isQualifiedDynamicLoaderMap,
  type QualifiedLeafMap,
  resolveDictionaryRead,
} from '@intlayer/core/dictionaryManipulator';
import { LIVE_STARTUP_GLOBAL } from '@intlayer/core/live';
import { normalizeBasePath } from '@intlayer/core/localization';
import { detectFileRouter } from '@intlayer/engine/localeRoutes';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { HtmlTagDescriptor, Plugin } from 'vite';
import {
  type BundleChunk,
  collectDictionaryChunksByKey,
  collectDictionaryChunksByLocale,
  collectStaticClosure,
  type DictionaryChunksByLocale,
  isBundleChunk,
  type PreloadedRead,
  type PreloadedReadsByModule,
  type QualifiedEntrySpecifiers,
  toPosixModuleId,
} from './dictionaryChunks';
import { isEstreeNode } from './estreeImports';
import { readQualifiedEntrySpecifiers } from './intlayerSsrChunkPreloadPlugin';
import {
  createDirectoryPattern,
  DYNAMIC_IMPORT_PATTERN,
} from './moduleFilters';

/**
 * The subset of a Rolldown/Rollup output chunk this plugin reads.
 *
 * Declared structurally so the plugin keeps working against the bundler Vite
 * ships, whose output types are not re-exported identically across versions.
 */
export type StartupChunk = BundleChunk & { type: 'chunk' };

/** An output bundle, keyed by file name, as handed to `transformIndexHtml`. */
export type StartupBundle = Record<
  string,
  StartupChunk | { type: 'asset'; fileName: string }
>;

/** Dictionary chunk file names to preload, per locale. */
export type StartupChunksByLocale = DictionaryChunksByLocale;

/** Resolved module ids each module `import()`s unconditionally on evaluation. */
export type EagerDynamicImports = ReadonlyMap<string, ReadonlySet<string>>;

/**
 * Fields of an expression evaluated whenever the expression itself is, so an
 * `import()` found there runs with it. Anything absent (function bodies,
 * conditional branches, the right side of `&&`/`||`/`??`) may never run.
 */
const EAGER_FIELDS: Record<string, readonly string[]> = {
  AwaitExpression: ['argument'],
  ParenthesizedExpression: ['expression'],
  ChainExpression: ['expression'],
  SequenceExpression: ['expressions'],
  CallExpression: ['callee', 'arguments'],
  NewExpression: ['callee', 'arguments'],
  MemberExpression: ['object'],
  AssignmentExpression: ['right'],
  ArrayExpression: ['elements'],
  ObjectExpression: ['properties'],
  Property: ['value'],
  SpreadElement: ['argument'],
  ConditionalExpression: ['test'],
  LogicalExpression: ['left'],
  UnaryExpression: ['argument'],
  TemplateLiteral: ['expressions'],
};

/**
 * Lists the `import()` specifiers a module evaluates unconditionally: those in
 * a top-level statement, outside any function, branch or short-circuit.
 *
 * `export const boot = import('./main').then(…)` is one — the imported chunk
 * starts loading as soon as the importer runs, so it belongs to the startup
 * closure. `lazy(() => import('./Page'))` or a route loader is not.
 *
 * @param program - ESTree `Program` of the module (as `this.parse` returns).
 * @returns String-literal specifiers, in source order.
 */
export const findEagerDynamicImports = (program: unknown): string[] => {
  const specifiers: string[] = [];

  const visit = (node: unknown): void => {
    if (Array.isArray(node)) {
      for (const element of node) visit(element);
      return;
    }
    if (!isEstreeNode(node)) return;

    if (node.type === 'ImportExpression') {
      const source = node.source;
      if (isEstreeNode(source) && typeof source.value === 'string') {
        specifiers.push(source.value);
      }
      return;
    }

    for (const field of EAGER_FIELDS[node.type] ?? []) visit(node[field]);
  };

  const body =
    isEstreeNode(program) && Array.isArray(program.body) ? program.body : [];

  for (const statement of body) {
    if (!isEstreeNode(statement)) continue;

    const declaration =
      statement.type === 'ExportNamedDeclaration' ||
      statement.type === 'ExportDefaultDeclaration'
        ? statement.declaration
        : statement;
    if (!isEstreeNode(declaration)) continue;

    if (declaration.type === 'ExpressionStatement') {
      visit(declaration.expression);
    } else if (declaration.type === 'VariableDeclaration') {
      for (const declarator of (declaration.declarations as unknown[]) ?? []) {
        if (isEstreeNode(declarator)) visit(declarator.init);
      }
    } else if (!declaration.type.endsWith('Declaration')) {
      // `export default <expression>`
      visit(declaration);
    }
  }

  return specifiers;
};

/**
 * File names of the chunks evaluated before first paint: the entry chunk, its
 * static imports and the `import()`s they run unconditionally.
 */
export const collectStartupClosure = (
  entryChunk: StartupChunk,
  bundle: StartupBundle,
  eagerDynamicImports: EagerDynamicImports
): Set<string> => {
  const chunkByModuleId = new Map<string, BundleChunk>();
  for (const output of Object.values(bundle)) {
    if (!isBundleChunk(output)) continue;
    for (const moduleId of output.moduleIds) {
      chunkByModuleId.set(toPosixModuleId(moduleId), output);
    }
  }

  return collectStaticClosure([entryChunk.fileName], bundle, (output) =>
    output.moduleIds.flatMap((moduleId) =>
      [...(eagerDynamicImports.get(toPosixModuleId(moduleId)) ?? [])].flatMap(
        (targetId) => chunkByModuleId.get(targetId)?.fileName ?? []
      )
    )
  );
};

/**
 * Lists, per locale, the dictionary chunks fetched while the entry chunk's
 * static import closure evaluates.
 *
 * A dynamic entry point (`<dynamicDictionariesDir>/<key>.mjs`) inlined into a
 * chunk of that closure starts loading its locale's JSON as it evaluates (see
 * `intlayerPreload`). Those requests are only discovered once the entry JS has
 * downloaded and run; listing them lets the HTML start them alongside it.
 *
 * The closure follows static imports and, recursively, the `import()`s a
 * startup module evaluates unconditionally (a bootstrap entry doing
 * `import('./main')`); lazy routes and `React.lazy` sections stay out.
 *
 * Chunks are found through the module graph rather than their names, so the
 * result holds whatever grouping `intlayerChunk` applied.
 *
 * @param entryChunk - The chunk the HTML page boots from.
 * @param bundle - The whole output bundle.
 * @param dynamicDictionariesDir - Absolute dictionaries root (any separator).
 * @param preloadedKeys - Keys whose entry point received the preload preamble.
 * @param eagerDynamicImports - Unconditional `import()` targets per module.
 * @returns Chunk file names per locale, without duplicates.
 */
export const collectStartupDictionaryChunks = (
  entryChunk: StartupChunk,
  bundle: StartupBundle,
  dynamicDictionariesDir: string,
  preloadedKeys: ReadonlySet<string>,
  eagerDynamicImports: EagerDynamicImports = new Map()
): StartupChunksByLocale => {
  const closure = collectStartupClosure(
    entryChunk,
    bundle,
    eagerDynamicImports
  );

  // A dictionary chunk's own imports (bundler runtime) usually sit in the
  // closure already; the rest must arrive with it.
  return collectDictionaryChunksByLocale({
    closure,
    chunks: bundle,
    dynamicDictionariesDir,
    preloadedKeys,
    loadedFileNames: closure,
  });
};

/**
 * Lists, per locale, the chunks holding the collection and variant entries the
 * startup modules read (see `intlayerPreloadReads`).
 *
 * @param reads - Reads of the modules evaluated at startup.
 * @param bundle - The whole output bundle.
 * @param dynamicDictionariesDir - Absolute dictionaries root (any separator).
 * @param locales - Locales to list the chunks for.
 * @param readQualifiedEntry - Reads a collection's or a variant's entry point.
 */
export const collectStartupReadChunks = (
  reads: readonly PreloadedRead[],
  bundle: StartupBundle,
  dynamicDictionariesDir: string,
  locales: readonly LocalesValues[],
  readQualifiedEntry: (key: string) => QualifiedEntrySpecifiers | undefined
): StartupChunksByLocale => {
  if (reads.length === 0) return {};

  const chunksByKey = collectDictionaryChunksByKey(
    bundle,
    dynamicDictionariesDir,
    '',
    readQualifiedEntry
  );

  return Object.fromEntries(
    locales.map((contextLocale) => {
      const files = reads.flatMap(({ key, localeOrSelector }) => {
        const chunkMap = chunksByKey[key];
        if (!isQualifiedDynamicLoaderMap(chunkMap)) return [];

        const { locale, selector } = resolveDictionaryRead({
          localeOrSelector,
          contextLocale,
          dictionaryKey: key,
        });

        return collectQualifiedLeaves(
          chunkMap as unknown as QualifiedLeafMap<string[]>,
          locale,
          selector
        ).leaves.flatMap(({ leaf }) => leaf);
      });

      return [contextLocale, [...new Set(files)]];
    })
  );
};

/** Merges two lists of chunks per locale, without duplicates. */
const mergeChunksByLocale = (
  first: StartupChunksByLocale,
  second: StartupChunksByLocale
): StartupChunksByLocale =>
  Object.fromEntries(
    [...new Set([...Object.keys(first), ...Object.keys(second)])].map(
      (locale) => [
        locale,
        [...new Set([...(first[locale] ?? []), ...(second[locale] ?? [])])],
      ]
    )
  );

/** Routing settings the inline locale resolver is specialised for. */
export type LocaleResolverOptions = {
  locales: readonly string[];
  defaultLocale: string;
  mode: IntlayerConfig['routing']['mode'];
  domains?: IntlayerConfig['routing']['domains'];
  basePath?: IntlayerConfig['routing']['basePath'];
  storage: IntlayerConfig['routing']['storage'];
};

/** Hostname of a configured domain, which may be a bare host or a URL. */
const toHostname = (domain: string): string => {
  try {
    return /^https?:\/\//.test(domain) ? new URL(domain).hostname : domain;
  } catch {
    return domain;
  }
};

/**
 * Hostnames that identify a single locale, mirroring `getLocaleFromDomain`:
 * a hostname shared by several locales identifies none of them.
 */
const buildExclusiveDomainMap = (
  domains: LocaleResolverOptions['domains']
): Record<string, string> => {
  const localesByHostname = new Map<string, string[]>();
  for (const [locale, domain] of Object.entries(domains ?? {})) {
    if (typeof domain !== 'string') continue;
    const hostname = toHostname(domain);
    localesByHostname.set(hostname, [
      ...(localesByHostname.get(hostname) ?? []),
      locale,
    ]);
  }

  return Object.fromEntries(
    [...localesByHostname]
      .filter(([, locales]) => locales.length === 1)
      .map(([hostname, locales]) => [hostname, locales[0] as string])
  );
};

const serialize = (value: unknown): string => JSON.stringify(value);

/**
 * Statements declaring `l`, the locale of the visitor (`undefined` for the
 * default one), for the inline scripts of `index.html`. Reproduces
 * `resolveBrowserLocale`: see {@link buildStartupPreloadScript}.
 *
 * @param options - Routing settings to specialise the resolver for.
 */
export const buildLocaleResolverStatements = (
  options: LocaleResolverOptions
): string => {
  const { locales, defaultLocale, mode, domains, storage } = options;
  const statements: string[] = [];

  // First path segment, once past the base path the application is served from
  const basePath = normalizeBasePath(options.basePath);
  const localeSegment = basePath
    ? `location.pathname.split("/")[(location.pathname+"/").indexOf(${serialize(`${basePath}/`)})?1:${basePath.split('/').length}]`
    : 'location.pathname.split("/")[1]';

  const exclusiveDomains = buildExclusiveDomainMap(domains);
  if (Object.keys(exclusiveDomains).length > 0) {
    statements.push(`l=${serialize(exclusiveDomains)}[location.hostname];`);
  }

  if (mode === 'prefix-all') {
    statements.push(`l=l||v(${localeSegment});`);
  } else if (mode === 'prefix-no-default') {
    // An unprefixed URL *is* the default locale: storage is not consulted.
    statements.push(`l=l||v(${localeSegment})||${serialize(defaultLocale)};`);
  } else if (mode === 'search-params') {
    statements.push(
      `if(!l){var q=new URLSearchParams(location.search);q.has("locale")&&(l=v(q.get("locale"))||${serialize(defaultLocale)})}`
    );
  }

  const cookieNames = (storage.cookies ?? []).map(({ name }) => name);
  if (cookieNames.length > 0) {
    statements.push(
      `${serialize(cookieNames)}.forEach(function(n){l=l||v((document.cookie.split(";").find(function(c){return c.trim().indexOf(n+"=")==0})||"").split("=")[1])});`
    );
  }

  for (const [storageName, entries] of [
    ['localStorage', storage.localStorage],
    ['sessionStorage', storage.sessionStorage],
  ] as const) {
    const names = (entries ?? []).map(({ name }) => name);
    if (names.length === 0) continue;
    statements.push(
      `${serialize(names)}.forEach(function(n){try{l=l||v(${storageName}.getItem(n))}catch(e){}});`
    );
  }

  return [
    `var s=${serialize(locales)},v=function(x){return s.indexOf(x)>-1?x:void 0},l;`,
    `try{${statements.join('')}}catch(e){}`,
  ].join('');
};

/**
 * Builds the inline script that resolves the visitor's locale and preloads its
 * startup dictionary chunks.
 *
 * The resolution reproduces `resolveBrowserLocale` (what the preamble uses):
 * an exclusive domain, then a URL that carries a locale, then cookies,
 * localStorage and sessionStorage in configured order, then the default
 * locale. Agreeing with it is what makes the preloaded chunk the one the
 * preamble asks for; disagreeing costs one unused download, nothing more.
 *
 * Branches the configuration cannot reach are not emitted, keeping the script
 * at a few hundred bytes. It is inline, so a strict `script-src` policy needs a
 * hash or nonce for it (or `build.dictionariesPreload: false`).
 *
 * @param options - Routing settings to specialise the resolver for.
 * @param chunksByLocale - Chunks to preload per locale.
 * @param assetBase - Prefix joined to every chunk file name.
 * @param liveKeysByFile - With Live Content, dictionary keys of each chunk. A
 *   chunk whose dictionaries all changed since the build is not preloaded, when
 *   the script of `intlayerLiveStartup` already knows it.
 * @returns The script source, or `null` when no locale has chunks to preload.
 */
export const buildStartupPreloadScript = (
  options: LocaleResolverOptions,
  chunksByLocale: StartupChunksByLocale,
  assetBase: string,
  liveKeysByFile?: Record<string, string[]>
): string | null => {
  const preloadMap = Object.fromEntries(
    Object.entries(chunksByLocale).filter(([, files]) => files.length > 0)
  );
  if (Object.keys(preloadMap).length === 0) return null;

  const skipOutdatedChunk = liveKeysByFile
    ? `var g=window.${LIVE_STARTUP_GLOBAL},k=${serialize(liveKeysByFile)}[h];if(g&&g.changed&&k&&k.every(function(i){return g.changed[i]}))return;`
    : '';

  return [
    `(function(){${buildLocaleResolverStatements(options)}`,
    `(${serialize(preloadMap)}[l||${serialize(options.defaultLocale)}]||[]).forEach(function(h){`,
    skipOutdatedChunk,
    `var e=document.createElement("link");e.rel="modulepreload";e.crossOrigin="";`,
    `e.href=${serialize(assetBase)}+h;document.head.appendChild(e)})})();`,
  ].join('');
};

/**
 * Resolves the prefix that turns an output file name into a URL usable from
 * the HTML page.
 *
 * An absolute or URL `base` is used as-is; a relative one (`''`, `./`) is made
 * relative to the page, the way Vite rewrites its own asset URLs in HTML.
 *
 * @param base - Vite's resolved `base`.
 * @param htmlPath - Public path of the page (`/index.html`, `/nested/a.html`).
 */
export const resolveAssetBase = (base: string, htmlPath: string): string => {
  if (base.startsWith('/') || /^[a-z][a-z\d+.-]*:/i.test(base)) {
    return base.endsWith('/') ? base : `${base}/`;
  }

  const depth = htmlPath.split('/').filter(Boolean).length - 1;
  return depth > 0 ? '../'.repeat(depth) : './';
};

/**
 * Dictionary keys each chunk holds, for the chunks listed.
 *
 * @param fileNames - Chunks to describe.
 * @param bundle - The whole output bundle.
 * @param dynamicDictionariesDir - Absolute dictionaries root (any separator).
 */
export const collectKeysByFile = (
  fileNames: Iterable<string>,
  bundle: StartupBundle,
  dynamicDictionariesDir: string
): Record<string, string[]> => {
  const jsonRoot = `${toPosixModuleId(dynamicDictionariesDir)}/${DYNAMIC_DICTIONARIES_JSON_SUBDIR}/`;
  const keysByFile: Record<string, string[]> = {};

  for (const fileName of fileNames) {
    const output = bundle[fileName];
    if (!isBundleChunk(output)) continue;

    const keys = output.moduleIds
      .map(toPosixModuleId)
      .filter((moduleId) => moduleId.startsWith(jsonRoot))
      .map((moduleId) => moduleId.slice(jsonRoot.length).split('/')[0] ?? '');

    if (keys.length > 0) keysByFile[fileName] = [...new Set(keys)];
  }

  return keysByFile;
};

/** Whether the project in `baseDir` declares SvelteKit in its dependencies. */
export const isSvelteKitProject = (baseDir: string): boolean =>
  detectFileRouter(baseDir)?.name === 'SvelteKit';

/**
 * Starts the startup dictionary downloads from the HTML page, in parallel with
 * the entry JS.
 *
 * `intlayerPreload` moves a dictionary request to the moment its consumer
 * module evaluates. For the modules evaluated at startup that moment is still
 * after the entry JS has downloaded, parsed and run, so the first paint of a
 * page whose text lives in a dictionary waits on a second round trip. This
 * plugin removes that wait: it lists the dictionary chunks the entry's static
 * closure will request, per locale, and injects an inline script that resolves
 * the visitor's locale and emits `<link rel="modulepreload">` for them.
 *
 * Only pages built from an `index.html` are handled: frameworks that render
 * their own document (SSR) never call `transformIndexHtml`.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 * @param preloadedKeys - Keys the preload plugin injected its preamble into.
 * @param preloadedReads - Collection and variant reads preloaded per module.
 * @param eagerDynamicImports - Registry receiving the unconditional `import()`
 *   targets of each module, which `intlayerLiveStartup` reads.
 */
export const intlayerHtmlPreload = (
  intlayerConfig: IntlayerConfig,
  preloadedKeys: ReadonlySet<string>,
  preloadedReads: PreloadedReadsByModule = new Map(),
  eagerDynamicImports: Map<string, Set<string>> = new Map()
): Plugin => {
  const appLogger = getAppLogger(intlayerConfig);
  let base = '/';
  /** The bundler's parser, which the HTML hook has no access to. */
  let parse: ((code: string) => unknown) | undefined;
  /** The generated entry points only hold loaders, never run on evaluation. */
  const generatedEntryPattern = createDirectoryPattern([
    intlayerConfig.system.dynamicDictionariesDir,
    intlayerConfig.system.fetchDictionariesDir,
  ]);

  return {
    name: 'vite-intlayer-html-preload-plugin',

    // SvelteKit renders its own HTML shell (`src/app.html`): there is no
    // `index.html` to transform, and Kit warns about every plugin that tries
    apply: (_viteConfig, env) =>
      intlayerConfig.build.dictionariesPreload &&
      env.command === 'build' &&
      !isSvelteKitProject(intlayerConfig.system.baseDir),

    configResolved: (resolvedConfig) => {
      base = resolvedConfig.base;
    },

    buildStart() {
      parse = (code) => this.parse(code);
    },

    /**
     * Records the `import()`s each client module evaluates unconditionally.
     * A normal-order hook sees plain JavaScript (TypeScript and JSX already
     * stripped) before Vite wraps dynamic imports in its preload helper.
     */
    transform: {
      filter: {
        id: { exclude: generatedEntryPattern },
        code: DYNAMIC_IMPORT_PATTERN,
      },
      async handler(code, moduleId, options) {
        if (options?.ssr || !DYNAMIC_IMPORT_PATTERN.test(code)) return null;
        if (generatedEntryPattern.test(moduleId)) return null;

        let specifiers: string[];
        try {
          specifiers = findEagerDynamicImports(this.parse(code));
        } catch {
          return null;
        }

        const importerId = toPosixModuleId(moduleId);
        eagerDynamicImports.delete(importerId);

        for (const specifier of specifiers) {
          const resolved = await this.resolve(specifier, moduleId);
          if (!resolved || resolved.external) continue;

          const targets = eagerDynamicImports.get(importerId) ?? new Set();
          targets.add(toPosixModuleId(resolved.id));
          eagerDynamicImports.set(importerId, targets);
        }

        return null;
      },
    },

    transformIndexHtml: {
      // `post`: the bundle (and its entry chunk) only exists at this stage.
      order: 'post',
      handler: (_html, context): HtmlTagDescriptor[] | undefined => {
        const { chunk, bundle } = context;
        if (!chunk || !bundle) return undefined;

        const { locales, defaultLocale } = intlayerConfig.internationalization;
        const { dynamicDictionariesDir } = intlayerConfig.system;
        const entryChunk = chunk as unknown as StartupChunk;
        const startupBundle = bundle as unknown as StartupBundle;

        const startupReads = [
          ...collectStartupClosure(
            entryChunk,
            startupBundle,
            eagerDynamicImports
          ),
        ].flatMap((fileName) => {
          const output = startupBundle[fileName];
          return isBundleChunk(output)
            ? output.moduleIds.flatMap(
                (moduleId) => preloadedReads.get(moduleId) ?? []
              )
            : [];
        });

        const chunksByLocale = mergeChunksByLocale(
          collectStartupDictionaryChunks(
            entryChunk,
            startupBundle,
            dynamicDictionariesDir,
            preloadedKeys,
            eagerDynamicImports
          ),
          collectStartupReadChunks(
            startupReads,
            startupBundle,
            dynamicDictionariesDir,
            locales,
            (key) =>
              readQualifiedEntrySpecifiers(
                parse?.(
                  readFileSync(
                    join(dynamicDictionariesDir, `${key}.mjs`),
                    'utf8'
                  )
                )
              )
          )
        );

        const { mode, domains, storage, basePath } = intlayerConfig.routing;

        const script = buildStartupPreloadScript(
          { locales, defaultLocale, mode, domains, storage, basePath },
          chunksByLocale,
          resolveAssetBase(base, context.path),
          intlayerConfig.liveContent?.enabled
            ? collectKeysByFile(
                Object.values(chunksByLocale).flat(),
                startupBundle,
                dynamicDictionariesDir
              )
            : undefined
        );
        if (!script) return undefined;

        const chunkCount = Math.max(
          ...Object.values(chunksByLocale).map((files) => files.length)
        );
        appLogger(
          `Preloading up to ${colorizeNumber(chunkCount)} startup dictionary chunks from ${context.path}.`,
          { isVerbose: true }
        );

        return [{ tag: 'script', children: script, injectTo: 'head-prepend' }];
      },
    },
  };
};
