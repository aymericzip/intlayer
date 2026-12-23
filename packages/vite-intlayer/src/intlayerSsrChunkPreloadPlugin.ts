import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import {
  CLIENT_DICTIONARY_CHUNKS_GLOBAL,
  DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from '@intlayer/config/defaultValues';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Plugin } from 'vite';
import {
  collectDictionaryChunksByKey,
  type DictionaryChunksByKey,
  type QualifiedEntrySpecifiers,
} from './dictionaryChunks';
import {
  collectImportExpressions,
  getStaticImportSpecifier,
  isEstreeNode,
} from './estreeImports';

/** Module the server bundle imports to register the client chunk URLs. */
export const CLIENT_DICTIONARY_CHUNKS_ID =
  'virtual:intlayer/client-dictionary-chunks';
const RESOLVED_CLIENT_DICTIONARY_CHUNKS_ID = `\0${CLIENT_DICTIONARY_CHUNKS_ID}`;

/**
 * Client chunk URLs of the last client build, by project root.
 *
 * Module scope, not plugin scope: frameworks build the client and the server
 * from separate configurations (React Router, Nuxt) whose plugin instances
 * share nothing but this module.
 */
const dictionaryChunksByRoot = new Map<string, DictionaryChunksByKey>();

/**
 * Prefix of the recorded chunk URLs. A relative base (`./`, Nuxt's) only
 * resolves against the page URL, so the file names are kept relative to the
 * public root instead, for the server renderer to prefix.
 */
const getRecordedBase = (base: string): string =>
  base.startsWith('/') || /^[a-z][a-z\d+.-]*:\/\//i.test(base) ? base : '';

/**
 * Matches the bundled dictionaries a server module imports (the SSR-static
 * read of a dynamic dictionary), capturing the key.
 *
 * @param dictionariesDirName - Base name of `system.dictionariesDir`.
 */
export const createDictionaryImportRegex = (
  dictionariesDirName: string
): RegExp => {
  // `/`, or one or two backslashes (a Windows path escaped in a JS string)
  const separator = String.raw`(?:/|\\{1,2})`;
  const escapedName = dictionariesDirName.replace(
    /[.*+?^${}()|[\]\\]/g,
    String.raw`\$&`
  );

  return new RegExp(
    String.raw`${separator}${escapedName}${separator}([^\\/'"]+)\.json['"]`,
    'g'
  );
};

/**
 * Whether a server module reads one of `dynamicKeys` from bundled JSON.
 *
 * @param code - Transformed server module source.
 * @param dictionaryImportRegex - From {@link createDictionaryImportRegex}.
 * @param dynamicKeys - Keys with client chunks.
 */
export const readsDynamicDictionary = (
  code: string,
  dictionaryImportRegex: RegExp,
  dynamicKeys: Readonly<Record<string, unknown>>
): boolean => {
  for (const match of code.matchAll(dictionaryImportRegex)) {
    if (Object.hasOwn(dynamicKeys, match[1]!)) return true;
  }

  return false;
};

/**
 * Reads a literal of a generated entry point: strings and arrays as they are,
 * objects key by key, and a loader as the specifier it imports.
 */
export const readEntryValue = (node: unknown): unknown => {
  if (!isEstreeNode(node)) return undefined;

  if (node.type === 'Literal') return node.value;

  if (node.type === 'ArrayExpression' && Array.isArray(node.elements)) {
    return node.elements.map(readEntryValue);
  }

  if (node.type === 'ObjectExpression' && Array.isArray(node.properties)) {
    const value: Record<string, unknown> = {};

    for (const property of node.properties) {
      if (!isEstreeNode(property) || !isEstreeNode(property.key)) continue;

      const name =
        property.key.type === 'Identifier'
          ? property.key.name
          : property.key.value;
      if (typeof name !== 'string' && typeof name !== 'number') continue;

      value[String(name)] = readEntryValue(property.value);
    }

    return value;
  }

  // A loader: `() => import('./json/<key>/…/<locale>.json')…`
  const [importExpression] = collectImportExpressions(node);
  return importExpression
    ? getStaticImportSpecifier(importExpression)
    : undefined;
};

/**
 * Reads the loader map of a collection's or a variant's generated entry point
 * (`writeDynamicDictionary`), each loader replaced by the specifier it imports.
 *
 * @param program - ESTree `Program` of the entry point.
 * @returns The specifier map, or `undefined` for a plain entry point.
 */
export const readQualifiedEntrySpecifiers = (
  program: unknown
): QualifiedEntrySpecifiers | undefined => {
  const body = isEstreeNode(program) ? program.body : undefined;
  if (!Array.isArray(body)) return undefined;

  for (const statement of body) {
    if (
      !isEstreeNode(statement) ||
      statement.type !== 'VariableDeclaration' ||
      !Array.isArray(statement.declarations)
    ) {
      continue;
    }

    for (const declarator of statement.declarations) {
      if (
        !isEstreeNode(declarator) ||
        !isEstreeNode(declarator.id) ||
        declarator.id.name !== DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER
      ) {
        continue;
      }

      const loaderMap = readEntryValue(declarator.init);

      return typeof loaderMap === 'object' &&
        loaderMap !== null &&
        Array.isArray(
          (loaderMap as Record<string, unknown>)[QUALIFIER_DYNAMIC_TYPES_KEY]
        )
        ? (loaderMap as QualifiedEntrySpecifiers)
        : undefined;
    }
  }

  return undefined;
};

/**
 * Source of the module registering the client chunk URLs on the global the
 * bindings' server renderers read (`getClientDictionaryChunkUrls`).
 */
export const buildClientDictionaryChunksModule = (
  dictionaryChunks: DictionaryChunksByKey
): string =>
  `globalThis.${CLIENT_DICTIONARY_CHUNKS_GLOBAL}=${JSON.stringify(dictionaryChunks)};`;

/**
 * Lets server renders announce the browser chunks of the dynamic dictionaries
 * a page reads (`<link rel="modulepreload">`), so they download alongside the
 * page's JavaScript instead of once it has evaluated.
 *
 * The client build records the chunk URLs of each dictionary per locale (per
 * entry for a collection or a variant); the server build that follows imports
 * them into every module reading a dynamic dictionary. The bindings' server
 * `useDictionary` then announces the chunks of the rendered locale, or of the
 * entries the read targets. When the server builds first (Astro), nothing is
 * recorded and nothing is announced.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 */
export const intlayerSsrChunkPreload = (
  intlayerConfig: IntlayerConfig
): Plugin => {
  const dictionariesDirName = basename(
    normalizePath(intlayerConfig.system.dictionariesDir)
  );
  const dictionaryImportRegex =
    createDictionaryImportRegex(dictionariesDirName);
  let root = '';
  let base = '/';
  let isServerBuild = false;

  return {
    name: 'vite-intlayer-ssr-chunk-preload-plugin',

    apply: (_viteConfig, env) =>
      intlayerConfig.build.dictionariesPreload && env.command === 'build',

    configResolved: (resolvedConfig) => {
      root = normalizePath(resolvedConfig.root);
      base = resolvedConfig.base;
      isServerBuild = Boolean(resolvedConfig.build.ssr);
    },

    generateBundle: {
      order: 'post',
      handler(_outputOptions, bundle) {
        const consumer =
          this.environment?.config.consumer ??
          (isServerBuild ? 'server' : 'client');
        if (consumer !== 'client') return;

        const { dynamicDictionariesDir } = intlayerConfig.system;

        // The entry points name the chunks of a collection's or a variant's
        // entries, aliases included: the bundle alone cannot tell them apart
        const readQualifiedEntry = (
          key: string
        ): QualifiedEntrySpecifiers | undefined => {
          const entryPath = join(dynamicDictionariesDir, `${key}.mjs`);
          if (typeof this.parse !== 'function' || !existsSync(entryPath)) {
            return undefined;
          }

          try {
            return readQualifiedEntrySpecifiers(
              this.parse(readFileSync(entryPath, 'utf-8'))
            );
          } catch {
            return undefined;
          }
        };

        const dictionaryChunks = collectDictionaryChunksByKey(
          bundle,
          dynamicDictionariesDir,
          getRecordedBase(base),
          readQualifiedEntry
        );

        // Static mode: nothing to announce, server modules stay untouched
        if (Object.keys(dictionaryChunks).length === 0) {
          dictionaryChunksByRoot.delete(root);
          return;
        }

        dictionaryChunksByRoot.set(root, dictionaryChunks);
      },
    },

    resolveId: (source) =>
      source === CLIENT_DICTIONARY_CHUNKS_ID
        ? RESOLVED_CLIENT_DICTIONARY_CHUNKS_ID
        : null,

    load: (moduleId) =>
      moduleId === RESOLVED_CLIENT_DICTIONARY_CHUNKS_ID
        ? buildClientDictionaryChunksModule(
            dictionaryChunksByRoot.get(root) ?? {}
          )
        : null,

    transform: {
      order: 'post',
      filter: { code: dictionariesDirName },
      handler(code, moduleId, options) {
        if (!options?.ssr || moduleId.startsWith('\0')) return null;

        const dictionaryChunks = dictionaryChunksByRoot.get(root);
        if (!dictionaryChunks || code.includes(CLIENT_DICTIONARY_CHUNKS_ID)) {
          return null;
        }

        if (
          // Cheap filter first: most server modules import no dictionary
          !code.includes(dictionariesDirName) ||
          !readsDynamicDictionary(code, dictionaryImportRegex, dictionaryChunks)
        ) {
          return null;
        }

        // Appended, so the source map stays valid: an import is hoisted, the
        // registration still runs before this module's body.
        return {
          code: `${code}\nimport ${JSON.stringify(CLIENT_DICTIONARY_CHUNKS_ID)};\n`,
          map: null,
        };
      },
    },
  };
};
