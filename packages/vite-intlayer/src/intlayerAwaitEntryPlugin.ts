import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import MagicString from 'magic-string';
import type { Plugin } from 'vite';
import {
  type BundleChunk,
  collectStaticClosure,
  DICTIONARY_PRELOAD_RUNTIME_ID,
  isBundleChunk,
  toPosixModuleId,
} from './dictionaryChunks';
import type { EstreeNode } from './estreeImports';
import { createDynamicDictionariesCheck } from './hasDynamicDictionaries';
import { getDirectivePrologueEnd } from './intlayerAwaitPreloadsPlugin';

/** Local name the runtime is imported under in a page's entry module. */
export const AWAIT_STARTUP_IDENTIFIER = '__intlayerAwaitStartupDictionaries';

/**
 * Virtual module turning the wait on. The bindings that need it import it, so
 * the bundler leaves the code of the wait out of the other applications.
 */
const ENABLE_STARTUP_LOADS_ID = 'virtual:intlayer/enable-startup-loads';
const RESOLVED_ENABLE_STARTUP_LOADS_ID = `\0${ENABLE_STARTUP_LOADS_ID}`;

/** Argument marking the injected call, which `renderChunk` awaits or drops. */
const STARTUP_MARKER = '__intlayerStartupDictionaries';

/** Matches the injected call, however the bundler renamed the function. */
const STARTUP_CALL_PATTERN = new RegExp(
  `([\\w$]+)\\(\\s*(["'\`])${STARTUP_MARKER}\\2\\s*\\)`,
  'g'
);

/**
 * Bindings whose first render needs its content in memory. Svelte, Lit and
 * vanilla re-render on a notification, so they would blank the page's text;
 * Solid drops the server markup of a boundary that suspends while hydrating.
 */
const NOTIFYING_BINDING_PATTERN = /\/(?:svelte|lit|vanilla|solid)-intlayer\//;

/** ES modules: neither CommonJS, nor a style or template sub-module. */
const ES_MODULE_PATTERN = /\.(?:m?[jt]s|[jt]sx|svelte)$/;

/** First version of each browser that runs a top-level `await`. */
const TOP_LEVEL_AWAIT_VERSIONS: Record<string, number> = {
  chrome: 89,
  edge: 89,
  firefox: 89,
  safari: 15,
  ios: 15,
  opera: 75,
  es: 2022,
};

/**
 * Whether every configured build target runs a top-level `await`: the build
 * fails on one that a target does not support. An unknown target counts as
 * unsupported.
 *
 * @param target - Vite's resolved `build.target`.
 */
export const supportsTopLevelAwait = (
  target: string | string[] | false | undefined
): boolean =>
  [target || []].flat().every((entry) => {
    if (entry === 'esnext') return true;

    const [, name = '', version = ''] = /^([a-z]+)([\d.]+)$/.exec(entry) ?? [];

    return (
      Number.parseFloat(version) >= (TOP_LEVEL_AWAIT_VERSIONS[name] ?? NaN)
    );
  });

/**
 * Whether the entry chunk must wait for its dictionaries: its page renders
 * with a binding that needs its content in memory, and no dictionary chunk
 * imports the entry chunk back, which would wait for itself.
 *
 * @param entryChunk - Chunk holding the page's entry module.
 * @param chunks - Output chunks keyed by file name.
 * @param dynamicDictionariesDir - Dictionaries root (any separator).
 */
export const shouldAwaitStartupDictionaries = (
  entryChunk: BundleChunk,
  chunks: Readonly<Record<string, unknown>>,
  dynamicDictionariesDir: string
): boolean => {
  const usesNotifyingBinding = [
    ...collectStaticClosure([entryChunk.fileName], chunks),
  ].some((fileName) => {
    const chunk = chunks[fileName];
    return (
      isBundleChunk(chunk) &&
      chunk.moduleIds.some((moduleId) =>
        NOTIFYING_BINDING_PATTERN.test(toPosixModuleId(moduleId))
      )
    );
  });

  if (!usesNotifyingBinding) return false;

  const dictionariesRoot = `${normalizePath(dynamicDictionariesDir)}/`;
  const dictionaryFileNames = Object.values(chunks)
    .filter(isBundleChunk)
    .filter((chunk) =>
      chunk.moduleIds.some((moduleId) => {
        const posixId = toPosixModuleId(moduleId);
        return (
          posixId.startsWith(dictionariesRoot) && posixId.endsWith('.json')
        );
      })
    )
    .map(({ fileName }) => fileName);

  return !collectStaticClosure(dictionaryFileNames, chunks).has(
    entryChunk.fileName
  );
};

/**
 * Makes a page render once its startup dictionaries are in memory, when its
 * binding cannot hydrate without them (Svelte, Lit, vanilla, Solid).
 *
 * React keeps the server markup while a dictionary loads. The bindings that do
 * not suspend render at once and update when the content lands: hydration would
 * blank the pre-rendered text, and code reading a list would meet none. The
 * entry module of each HTML page awaits the loads its static imports started,
 * which `intlayerHtmlPreload` requested from the HTML, then runs as written.
 *
 * Client production builds only, only when a dictionary loads dynamically (the
 * runtime would be dead weight otherwise), and only for targets that support a top-level
 * `await`. Collections and variants are awaited too, once `intlayerPreloadReads`
 * registered what the page reads of them.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 */
export const intlayerAwaitEntry = (intlayerConfig: IntlayerConfig): Plugin => {
  /** Modules the HTML pages load through `<script type="module">`. */
  const entryModuleIds = new Set<string>();
  const hasDynamicDictionaries = createDynamicDictionariesCheck(intlayerConfig);
  let isSupported = false;

  return {
    name: 'vite-intlayer-await-entry-plugin',

    apply: (_config, env) =>
      intlayerConfig.build.dictionariesPreload && env.command === 'build',

    configResolved: ({ build }) => {
      isSupported = supportsTopLevelAwait(build.target);
    },

    // Pre order: Vite may transform the scripts of a page before the page
    resolveId: {
      order: 'pre',
      async handler(source, importer) {
        if (source === ENABLE_STARTUP_LOADS_ID) {
          return {
            id: RESOLVED_ENABLE_STARTUP_LOADS_ID,
            moduleSideEffects: true,
          };
        }
        if (!isSupported || !importer?.endsWith('.html')) return null;

        const resolved = await this.resolve(source, importer, {
          skipSelf: true,
        });
        if (
          resolved &&
          !resolved.external &&
          !resolved.id.startsWith('\0') &&
          !resolved.id.includes('/node_modules/')
        ) {
          entryModuleIds.add(resolved.id);
        }

        return resolved;
      },
    },

    load: (moduleId) =>
      moduleId === RESOLVED_ENABLE_STARTUP_LOADS_ID
        ? `import { enableStartupLoads } from '${DICTIONARY_PRELOAD_RUNTIME_ID}';\nenableStartupLoads();\n`
        : null,

    transform: {
      order: 'post',
      handler(code, moduleId, options) {
        if (options?.ssr) return null;

        const isNotifyingBinding =
          isSupported &&
          NOTIFYING_BINDING_PATTERN.test(toPosixModuleId(moduleId)) &&
          ES_MODULE_PATTERN.test(moduleId);

        if (!isNotifyingBinding && !entryModuleIds.has(moduleId)) return null;
        if (!hasDynamicDictionaries()) return null;

        if (isNotifyingBinding) {
          // Appended, so the source map stays valid
          return {
            code: `${code}\nimport '${ENABLE_STARTUP_LOADS_ID}';\n`,
            map: null,
          };
        }

        let program: EstreeNode;
        try {
          program = this.parse(code) as unknown as EstreeNode;
        } catch {
          return null;
        }

        const magicString = new MagicString(code);
        // Imports are hoisted: every startup dictionary is requested by then.
        // `renderChunk` adds the `await`: seeing one, the bundler stops merging
        // chunks, in the apps that end up not waiting too
        magicString.appendLeft(
          getDirectivePrologueEnd(program),
          `\nimport { awaitStartupDictionaries as ${AWAIT_STARTUP_IDENTIFIER} } from '${DICTIONARY_PRELOAD_RUNTIME_ID}';\n${AWAIT_STARTUP_IDENTIFIER}('${STARTUP_MARKER}');\n`
        );

        return {
          code: magicString.toString(),
          map: magicString.generateMap({
            source: moduleId,
            includeContent: true,
            hires: 'boundary',
          }),
        };
      },
    },

    renderChunk(code, chunk, _outputOptions, meta) {
      if (!code.includes(STARTUP_MARKER)) return null;

      const chunks: Readonly<Record<string, unknown>> =
        (meta as { chunks?: Record<string, unknown> } | undefined)?.chunks ??
        {};
      const isAwaited = shouldAwaitStartupDictionaries(
        chunk as unknown as BundleChunk,
        chunks,
        intlayerConfig.system.dynamicDictionariesDir
      );

      const replaceCall = (getReplacement: (name: string) => string) =>
        new MagicString(code).replace(STARTUP_CALL_PATTERN, (_match, name) =>
          getReplacement(name)
        );

      let magicString = replaceCall((name) =>
        isAwaited ? `await ${name}()` : 'void 0'
      );

      // Parsing the entry chunk is only worth it to check the `await`
      if (isAwaited) {
        try {
          this.parse(magicString.toString());
        } catch {
          // The bundler moved the entry module into a function: nothing to await
          magicString = replaceCall(() => 'void 0');
        }
      }

      return {
        code: magicString.toString(),
        map: magicString.generateMap({ hires: 'boundary' }),
      };
    },
  };
};
