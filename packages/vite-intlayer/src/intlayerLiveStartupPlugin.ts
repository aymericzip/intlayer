import { createRequire } from 'node:module';
import {
  DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from '@intlayer/config/defaultValues';
import {
  DYNAMIC_ENTRY_PATTERN,
  resolvePackageEsmEntry,
} from '@intlayer/config/dictionaryPreload';
import { normalizePath } from '@intlayer/config/utils';
import {
  LIVE_DICTIONARIES_PATH,
  LIVE_ROUTE_PREFIX,
  LIVE_STARTUP_GLOBAL,
  LIVE_STARTUP_STATE_TIMEOUT_MS,
  LIVE_STATE_PATH,
} from '@intlayer/core/live';
import { getDictionaries } from '@intlayer/entry';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { HtmlTagDescriptor, Plugin } from 'vite';
import { isBundleChunk, toPosixModuleId } from './dictionaryChunks';
import {
  buildLocaleResolverStatements,
  collectStartupClosure,
  type EagerDynamicImports,
  isSvelteKitProject,
  type LocaleResolverOptions,
  type StartupBundle,
  type StartupChunk,
} from './intlayerHtmlPreloadPlugin';
import { createDirectoryPattern } from './moduleFilters';

/** Revision in the build of each dictionary, by key. */
export type BuildRevisions = Record<string, string>;

/**
 * Builds the inline script reading the live state while the entry JS
 * downloads, then requesting the startup dictionaries changed since the build.
 * `preferLiveDictionary` picks both up. Before the entry JS runs, it also notes
 * whether the page already holds content, which must hydrate as it is.
 *
 * @param options - Routing settings to specialise the locale resolver for.
 * @param liveOrigin - `liveContent.url`; unset, the origin of the page.
 * @param startupRevisions - Dictionaries evaluated at startup.
 */
export const buildLiveStartupScript = (
  options: LocaleResolverOptions,
  liveOrigin: string | undefined,
  startupRevisions: BuildRevisions
): string => {
  const baseURL = `${(liveOrigin ?? '').replace(/\/+$/, '')}${LIVE_ROUTE_PREFIX}`;
  const serialize = (value: unknown): string =>
    JSON.stringify(value).replaceAll('<', '\\u003c');

  return [
    `(function(){${buildLocaleResolverStatements(options)}`,
    `l=l||${serialize(options.defaultLocale)};`,
    `var b=${serialize(baseURL)},r=${serialize(startupRevisions)},d={},n=function(){};`,
    `var g=window.${LIVE_STARTUP_GLOBAL}={responses:d,state:Promise.race([`,
    `fetch(b+${serialize(LIVE_STATE_PATH)}).then(function(a){return a.ok?a.json():void 0}).catch(n),`,
    `new Promise(function(f){setTimeout(f,${LIVE_STARTUP_STATE_TIMEOUT_MS})})`,
    `]).then(function(a){var c=a&&a.dictionaries||{};Object.keys(r).forEach(function(k){`,
    `if(c[k]&&c[k]!==r[k]){var u=b+${serialize(LIVE_DICTIONARIES_PATH)}+"/"+encodeURIComponent(k)+"/"+encodeURIComponent(l)+"?revision="+encodeURIComponent(c[k]);`,
    `d[u]=fetch(u).catch(n)}});return a})};`,
    // `interactive`: the document is parsed, deferred modules have not run yet
    `document.addEventListener("readystatechange",function(){`,
    `g.isPrerendered=[].some.call(document.body.children,function(e){`,
    `return !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|LINK)$/.test(e.tagName)&&!!e.textContent.trim()})`,
    `},{once:true})})();`,
  ].join('');
};

/**
 * First load of a page rendered in the browser with Live Content: loads the
 * dictionaries changed since the build from `intlayer live` only, rather than
 * rendering their outdated chunk until the overlay replaces it.
 *
 * Only pages built from an `index.html` get the script. Without it, or when the
 * page already holds content, the chunks load as generated: a page rendered on
 * a server must hydrate with what that server read.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 * @param eagerDynamicImports - Unconditional `import()` targets per module,
 *   filled by `intlayerHtmlPreload`.
 */
export const intlayerLiveStartup = (
  intlayerConfig: IntlayerConfig,
  eagerDynamicImports: EagerDynamicImports = new Map()
): Plugin => {
  const { dynamicDictionariesDir, baseDir } = intlayerConfig.system;
  const entryPattern = createDirectoryPattern([dynamicDictionariesDir], '.mjs');

  /** Entry points wrapped so far, kept across watch rebuilds. */
  const wrappedRevisions: BuildRevisions = {};

  return {
    name: 'vite-intlayer-live-startup-plugin',

    enforce: 'pre',

    apply: (_viteConfig, env) =>
      env.command === 'build' &&
      intlayerConfig.liveContent.enabled &&
      !isSvelteKitProject(baseDir),

    transform: {
      filter: { id: entryPattern },
      handler(code, moduleId, options) {
        if (options?.ssr || !entryPattern.test(moduleId)) return null;

        const key = DYNAMIC_ENTRY_PATTERN.exec(toPosixModuleId(moduleId))
          ?.groups?.key;

        // Collections and variants are never served live
        if (
          !key ||
          code.includes(QUALIFIER_DYNAMIC_TYPES_KEY) ||
          !code.includes(`const ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER} =`)
        ) {
          return null;
        }

        const revision = getDictionaries(intlayerConfig)[key]?.revision;

        if (!revision) return null;

        wrappedRevisions[key] = revision;

        const liveModuleId = normalizePath(
          resolvePackageEsmEntry(
            createRequire(import.meta.url),
            '@intlayer/core',
            './live'
          )
        );

        return {
          code: [
            `import { preferLiveDictionary as __intlayerPreferLive } from ${JSON.stringify(liveModuleId)};`,
            code,
            `__intlayerPreferLive(${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}, ${JSON.stringify(key)}, ${JSON.stringify(revision)});`,
            '',
          ].join('\n'),
          map: null,
        };
      },
    },

    transformIndexHtml: {
      // `post`: the bundle (and its entry chunk) only exists at this stage
      order: 'post',
      handler: (_html, { chunk, bundle }): HtmlTagDescriptor[] | undefined => {
        if (!chunk || !bundle || Object.keys(wrappedRevisions).length === 0) {
          return undefined;
        }

        const startupBundle = bundle as unknown as StartupBundle;
        const startupFiles = collectStartupClosure(
          chunk as unknown as StartupChunk,
          startupBundle,
          eagerDynamicImports
        );
        const startupRevisions: BuildRevisions = {};

        for (const fileName of startupFiles) {
          const output = startupBundle[fileName];

          if (!isBundleChunk(output)) continue;

          for (const moduleId of output.moduleIds) {
            if (!entryPattern.test(moduleId)) continue;

            const key = DYNAMIC_ENTRY_PATTERN.exec(toPosixModuleId(moduleId))
              ?.groups?.key;
            const revision = key ? wrappedRevisions[key] : undefined;

            if (key && revision) startupRevisions[key] = revision;
          }
        }

        const { locales, defaultLocale } = intlayerConfig.internationalization;
        const { mode, domains, storage, basePath } = intlayerConfig.routing;

        return [
          {
            tag: 'script',
            children: buildLiveStartupScript(
              { locales, defaultLocale, mode, domains, storage, basePath },
              intlayerConfig.liveContent.url,
              startupRevisions
            ),
            injectTo: 'head-prepend',
          },
        ];
      },
    },
  };
};
