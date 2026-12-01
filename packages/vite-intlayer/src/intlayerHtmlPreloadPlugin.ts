import { DYNAMIC_DICTIONARIES_JSON_SUBDIR } from '@intlayer/config/defaultValues';
import { colorizeNumber, getAppLogger } from '@intlayer/config/logger';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { HtmlTagDescriptor, Plugin } from 'vite';

/**
 * The subset of a Rolldown/Rollup output chunk this plugin reads.
 *
 * Declared structurally so the plugin keeps working against the bundler Vite
 * ships, whose output types are not re-exported identically across versions.
 */
export type StartupChunk = {
  type: 'chunk';
  fileName: string;
  /** Chunks this one statically imports. */
  imports: string[];
  moduleIds: readonly string[];
};

/** An output bundle, keyed by file name, as handed to `transformIndexHtml`. */
export type StartupBundle = Record<
  string,
  StartupChunk | { type: 'asset'; fileName: string }
>;

/** Dictionary chunk file names to preload, per locale. */
export type StartupChunksByLocale = Record<string, string[]>;

/** Resolved module ids each module `import()`s unconditionally on evaluation. */
export type EagerDynamicImports = ReadonlyMap<string, ReadonlySet<string>>;

/** The ESTree node shape the eager-import walk reads. */
type EstreeNode = { type: string; [field: string]: unknown };

const isEstreeNode = (value: unknown): value is EstreeNode =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as EstreeNode).type === 'string';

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
  const dictionariesRoot = `${normalizePath(dynamicDictionariesDir)}/`;
  const jsonRoot = `${dictionariesRoot}${DYNAMIC_DICTIONARIES_JSON_SUBDIR}/`;
  const toPosixId = (moduleId: string): string =>
    normalizePath(moduleId.split('?', 1)[0] ?? moduleId);

  const chunkByModuleId = new Map<string, StartupChunk>();
  for (const output of Object.values(bundle)) {
    if (output.type !== 'chunk') continue;
    for (const moduleId of output.moduleIds) {
      chunkByModuleId.set(toPosixId(moduleId), output);
    }
  }

  // Startup closure: everything evaluated before first paint.
  const closure = new Set<string>();
  const pending = [entryChunk.fileName];
  while (pending.length > 0) {
    const fileName = pending.pop() as string;
    if (closure.has(fileName)) continue;
    closure.add(fileName);
    const output = bundle[fileName];
    if (output?.type !== 'chunk') continue;

    pending.push(...output.imports);
    for (const moduleId of output.moduleIds) {
      for (const targetId of eagerDynamicImports.get(toPosixId(moduleId)) ??
        []) {
        const targetChunk = chunkByModuleId.get(targetId);
        if (targetChunk) pending.push(targetChunk.fileName);
      }
    }
  }

  // Keys whose entry point evaluates within that closure.
  const startupKeys = new Set<string>();
  for (const fileName of closure) {
    const output = bundle[fileName];
    if (output?.type !== 'chunk') continue;
    for (const moduleId of output.moduleIds) {
      const posixId = toPosixId(moduleId);
      if (!posixId.startsWith(dictionariesRoot)) continue;
      const relativeId = posixId.slice(dictionariesRoot.length);
      if (relativeId.includes('/') || !relativeId.endsWith('.mjs')) continue;
      const key = relativeId.slice(0, -'.mjs'.length);
      if (preloadedKeys.has(key)) startupKeys.add(key);
    }
  }

  const chunksByLocale: StartupChunksByLocale = {};
  for (const [posixId, output] of chunkByModuleId) {
    if (!posixId.startsWith(jsonRoot) || !posixId.endsWith('.json')) continue;

    // Plain `<key>/<locale>.json` only: a qualified key reads its entries one
    // at a time, so the preamble never fetches them up front.
    const segments = posixId.slice(jsonRoot.length).split('/');
    if (segments.length !== 2) continue;

    const [key, fileName] = segments as [string, string];
    if (!startupKeys.has(key)) continue;

    const locale = fileName.slice(0, -'.json'.length);
    const files = chunksByLocale[locale] ?? [];

    // A dictionary chunk's own imports (bundler runtime) usually sit in the
    // closure already; the rest must arrive with it.
    for (const file of [output.fileName, ...output.imports]) {
      if (!closure.has(file) && !files.includes(file)) files.push(file);
    }
    chunksByLocale[locale] = files;
  }

  for (const files of Object.values(chunksByLocale)) files.sort();

  return chunksByLocale;
};

/** Routing settings the inline locale resolver is specialised for. */
export type LocaleResolverOptions = {
  locales: readonly string[];
  defaultLocale: string;
  mode: IntlayerConfig['routing']['mode'];
  domains?: IntlayerConfig['routing']['domains'];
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
 * @returns The script source, or `null` when no locale has chunks to preload.
 */
export const buildStartupPreloadScript = (
  options: LocaleResolverOptions,
  chunksByLocale: StartupChunksByLocale,
  assetBase: string
): string | null => {
  const preloadMap = Object.fromEntries(
    Object.entries(chunksByLocale).filter(([, files]) => files.length > 0)
  );
  if (Object.keys(preloadMap).length === 0) return null;

  const { locales, defaultLocale, mode, domains, storage } = options;
  const serialize = (value: unknown): string => JSON.stringify(value);
  const statements: string[] = [];

  const exclusiveDomains = buildExclusiveDomainMap(domains);
  if (Object.keys(exclusiveDomains).length > 0) {
    statements.push(`l=${serialize(exclusiveDomains)}[location.hostname];`);
  }

  if (mode === 'prefix-all') {
    statements.push(`l=l||v(location.pathname.split("/")[1]);`);
  } else if (mode === 'prefix-no-default') {
    // An unprefixed URL *is* the default locale: storage is not consulted.
    statements.push(
      `l=l||v(location.pathname.split("/")[1])||${serialize(defaultLocale)};`
    );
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
    `(function(){var s=${serialize(locales)},v=function(x){return s.indexOf(x)>-1?x:void 0},l;`,
    `try{${statements.join('')}}catch(e){}`,
    `(${serialize(preloadMap)}[l||${serialize(defaultLocale)}]||[]).forEach(function(h){`,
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

/** Cheap pre-filter: only modules with an `import(` are parsed. */
const EAGER_IMPORT_HINT = /\bimport\s*\(/;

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
 */
export const intlayerHtmlPreload = (
  intlayerConfig: IntlayerConfig,
  preloadedKeys: ReadonlySet<string>
): Plugin => {
  const appLogger = getAppLogger(intlayerConfig);
  let base = '/';
  const eagerDynamicImports = new Map<string, Set<string>>();

  return {
    name: 'vite-intlayer-html-preload-plugin',

    apply: (_viteConfig, env) =>
      intlayerConfig.build.dictionariesPreload && env.command === 'build',

    configResolved: (resolvedConfig) => {
      base = resolvedConfig.base;
    },

    /**
     * Records the `import()`s each client module evaluates unconditionally.
     * A normal-order hook sees plain JavaScript (TypeScript and JSX already
     * stripped) before Vite wraps dynamic imports in its preload helper.
     */
    async transform(code, moduleId, options) {
      if (options?.ssr || !EAGER_IMPORT_HINT.test(code)) return null;

      let specifiers: string[];
      try {
        specifiers = findEagerDynamicImports(this.parse(code));
      } catch {
        return null;
      }

      const importerId = normalizePath(moduleId.split('?', 1)[0] ?? moduleId);
      eagerDynamicImports.delete(importerId);

      for (const specifier of specifiers) {
        const resolved = await this.resolve(specifier, moduleId);
        if (!resolved || resolved.external) continue;

        const targets = eagerDynamicImports.get(importerId) ?? new Set();
        targets.add(normalizePath(resolved.id.split('?', 1)[0] ?? resolved.id));
        eagerDynamicImports.set(importerId, targets);
      }

      return null;
    },

    transformIndexHtml: {
      // `post`: the bundle (and its entry chunk) only exists at this stage.
      order: 'post',
      handler: (_html, context): HtmlTagDescriptor[] | undefined => {
        const { chunk, bundle } = context;
        if (!chunk || !bundle) return undefined;

        const chunksByLocale = collectStartupDictionaryChunks(
          chunk as unknown as StartupChunk,
          bundle as unknown as StartupBundle,
          intlayerConfig.system.dynamicDictionariesDir,
          preloadedKeys,
          eagerDynamicImports
        );

        const { locales, defaultLocale } = intlayerConfig.internationalization;
        const { mode, domains, storage } = intlayerConfig.routing;

        const script = buildStartupPreloadScript(
          { locales, defaultLocale, mode, domains, storage },
          chunksByLocale,
          resolveAssetBase(base, context.path)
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
