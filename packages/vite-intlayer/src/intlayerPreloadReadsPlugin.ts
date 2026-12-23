import { existsSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import {
  QUALIFIER_DYNAMIC_METADATA_KEY,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from '@intlayer/config/defaultValues';
import { normalizePath } from '@intlayer/config/utils';
import {
  DEFAULT_VARIANT_ID,
  parseItemSegment,
  serializeVariant,
} from '@intlayer/core/dictionaryManipulator';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { DictionaryVariantValue } from '@intlayer/types/dictionary';
import MagicString from 'magic-string';
import type { Plugin } from 'vite';
import {
  DICTIONARY_PRELOAD_RUNTIME_ID,
  type PreloadedRead,
  type QualifiedEntrySpecifiers,
  toPosixModuleId,
} from './dictionaryChunks';
import { type EstreeNode, isEstreeNode } from './estreeImports';
import {
  readEntryValue,
  readQualifiedEntrySpecifiers,
} from './intlayerSsrChunkPreloadPlugin';
import { NODE_MODULES_PATTERN } from './moduleFilters';

/** Local name the runtime is imported under in a transformed module. */
export const REGISTER_READ_IDENTIFIER = '__intlayerRegisterRead';

/** Hook the optimize plugin rewrites `useIntlayer` to in dynamic mode. */
const DYNAMIC_HOOK_NAME = 'useDictionaryDynamic';

/** Bindings whose first render needs its content (see `intlayerAwaitEntry`). */
const NOTIFYING_BINDING_PATTERN =
  /^(?:svelte|lit|vanilla|solid)-intlayer(?:\/|$)/;

/** Cheap pre-filter: a module naming none of them has no read to preload. */
const NOTIFYING_BINDING_HINT = /(?:svelte|lit|vanilla|solid)-intlayer/;

/**
 * Most variants preloaded for a read choosing one at run time, when none is the
 * `default`: past it, the page would download too much it does not show.
 */
export const MAX_PRELOADED_VARIANTS = 5;

/** A call site reading a dynamic dictionary. */
export type DynamicRead = {
  /** Local binding of the entry point. */
  loaderMapName: string;
  /** Specifier the entry point is imported from. */
  entrySpecifier: string;
  key: string;
  /**
   * Source of the locale or selector: absent without one, `null` when its
   * value is only known at run time.
   */
  argument?: string | null;
  /** Value of `argument`, when it is known. */
  localeOrSelector?: PreloadedRead['localeOrSelector'];
};

/** Whether an expression is a literal, or an object / array of literals. */
const isStaticExpression = (node: unknown): boolean => {
  if (!isEstreeNode(node)) return false;

  switch (node.type) {
    case 'Literal':
      return true;
    case 'ArrayExpression':
      return (node.elements as unknown[]).every(isStaticExpression);
    case 'ObjectExpression':
      return (node.properties as unknown[]).every(
        (property) =>
          isEstreeNode(property) &&
          property.type === 'Property' &&
          !property.computed &&
          isStaticExpression(property.value)
      );
    default:
      return false;
  }
};

/** Name of an `Identifier` node. */
const getIdentifierName = (node: unknown): string | undefined =>
  isEstreeNode(node) && node.type === 'Identifier'
    ? (node.name as string)
    : undefined;

/**
 * Lists the dynamic dictionary reads of a module bound to a binding that
 * cannot hydrate without its content.
 *
 * @param code - Module source, once optimized.
 * @param program - ESTree `Program` of `code`.
 */
export const collectDynamicReads = (
  code: string,
  program: EstreeNode
): DynamicRead[] => {
  const hookNames = new Set<string>();
  const specifierByDefaultImport = new Map<string, string>();

  for (const statement of program.body as unknown[]) {
    if (!isEstreeNode(statement) || statement.type !== 'ImportDeclaration') {
      continue;
    }
    const source = (statement.source as EstreeNode).value as string;

    for (const specifier of statement.specifiers as EstreeNode[]) {
      const localName = getIdentifierName(specifier.local);
      if (!localName) continue;

      if (specifier.type === 'ImportDefaultSpecifier') {
        specifierByDefaultImport.set(localName, source);
      } else if (
        getIdentifierName(specifier.imported) === DYNAMIC_HOOK_NAME &&
        NOTIFYING_BINDING_PATTERN.test(source)
      ) {
        hookNames.add(localName);
      }
    }
  }

  if (hookNames.size === 0) return [];

  const reads: DynamicRead[] = [];

  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const element of value) visit(element);
      return;
    }
    if (!isEstreeNode(value)) return;

    if (
      value.type === 'CallExpression' &&
      hookNames.has(getIdentifierName(value.callee) ?? '')
    ) {
      const [loaderMap, key, argument] = value.arguments as EstreeNode[];
      const loaderMapName = getIdentifierName(loaderMap);
      const entrySpecifier = specifierByDefaultImport.get(loaderMapName ?? '');

      if (loaderMapName && entrySpecifier && typeof key?.value === 'string') {
        const isStatic = isStaticExpression(argument);

        reads.push({
          loaderMapName,
          entrySpecifier,
          key: key.value,
          argument:
            argument &&
            (isStatic ? code.slice(argument.start, argument.end) : null),
          localeOrSelector: isStatic
            ? (readEntryValue(argument) as PreloadedRead['localeOrSelector'])
            : undefined,
        });
      }
    }

    for (const child of Object.values(value)) {
      if (typeof child === 'object') visit(child);
    }
  };

  visit(program.body);

  return reads;
};

/** Lists the variant ids an entry point declares, whatever the locale. */
const getVariantIds = (entry: QualifiedEntrySpecifiers): string[] => {
  const {
    [QUALIFIER_DYNAMIC_TYPES_KEY]: _qualifierTypes,
    [QUALIFIER_DYNAMIC_METADATA_KEY]: _metadata,
    ...variantsByLocale
  } = entry;

  return [
    ...new Set(
      Object.values(variantsByLocale).flatMap((variants) =>
        Object.keys(variants ?? {})
      )
    ),
  ];
};

/**
 * Variant value selecting an entry, from its serialized id: the inverse of
 * `serializeVariant`, `undefined` for an id it cannot rebuild.
 */
const parseVariantId = (
  variantId: string
): DictionaryVariantValue | undefined => {
  const decode = (segment: string): string => String(parseItemSegment(segment));

  return [
    decode(variantId),
    Object.fromEntries(
      variantId.split('&').map((field) => field.split('=').map(decode))
    ) as DictionaryVariantValue,
  ].find((variant) => serializeVariant(variant) === variantId);
};

/**
 * Lists the reads to preload: those of a collection or a variant, plain
 * dictionaries being covered by `intlayerPreload`.
 *
 * A selector only known at run time (`() => ({ variant })`) preloads the
 * `default` variant, the entry most reads start from. Without one, it preloads
 * every variant of a small group ({@link MAX_PRELOADED_VARIANTS}). A collection
 * item preloads nothing: loading all of them could download far more than the
 * page reads.
 *
 * @param reads - From {@link collectDynamicReads}.
 * @param getQualifiedEntry - Loader map of an entry point, `undefined` for a
 *   plain dictionary.
 */
export const selectPreloadedReads = (
  reads: DynamicRead[],
  getQualifiedEntry: (
    entrySpecifier: string
  ) => QualifiedEntrySpecifiers | undefined
): DynamicRead[] =>
  reads.flatMap((read) => {
    const entry = getQualifiedEntry(read.entrySpecifier);
    if (!entry) return [];
    if (read.argument !== null) return [read];
    if (entry[QUALIFIER_DYNAMIC_TYPES_KEY].includes('item')) return [];

    const variantIds = getVariantIds(entry);
    if (variantIds.includes(DEFAULT_VARIANT_ID)) return [read];
    if (variantIds.length > MAX_PRELOADED_VARIANTS) return [];

    return variantIds.flatMap((variantId) => {
      const variant = parseVariantId(variantId);
      if (variant === undefined) return [];

      const localeOrSelector = { variant };
      return [
        {
          ...read,
          argument: JSON.stringify(localeOrSelector),
          localeOrSelector,
        },
      ];
    });
  });

/** Builds the statements preloading the reads, without duplicates. */
export const buildReadPreloads = (reads: DynamicRead[]): string[] => [
  ...new Set(
    reads.map(
      ({ loaderMapName, key, argument }) =>
        `${REGISTER_READ_IDENTIFIER}(import.meta.url, ${loaderMapName}, ${JSON.stringify(key)}${argument ? `, ${argument}` : ''});`
    )
  ),
];

/**
 * Preloads the collection and variant entries read by modules whose binding
 * cannot hydrate without them (Svelte, Lit, vanilla, Solid), as
 * `intlayerPreload` does for plain dictionaries: the entries are requested when
 * the module evaluates, and the page or lazy route renders once they are in
 * memory.
 *
 * Client production builds only.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 * @param preloadedReads - Registry receiving the reads of each transformed
 *   module, used by `intlayerAwaitPreloads` and `intlayerHtmlPreload`.
 */
export const intlayerPreloadReads = (
  intlayerConfig: IntlayerConfig,
  preloadedReads: Map<string, readonly PreloadedRead[]>
): Plugin => {
  const dictionariesRoot = `${normalizePath(intlayerConfig.system.dynamicDictionariesDir)}/`;

  return {
    name: 'vite-intlayer-preload-reads-plugin',

    apply: (_config, env) =>
      intlayerConfig.build.dictionariesPreload && env.command === 'build',

    // Post order: `useIntlayer` is already bound to its entry point, and
    // Svelte components are plain JavaScript
    transform: {
      order: 'post',
      filter: {
        id: { exclude: NODE_MODULES_PATTERN },
        code: NOTIFYING_BINDING_HINT,
      },
      handler(code, moduleId, options) {
        if (options?.ssr || !code.includes(DYNAMIC_HOOK_NAME)) return null;
        // A React or Vue module reads through the same hook name
        if (!NOTIFYING_BINDING_HINT.test(code)) return null;
        if (NODE_MODULES_PATTERN.test(moduleId)) return null;

        const posixId = toPosixModuleId(moduleId);

        let program: EstreeNode;
        try {
          program = this.parse(code) as unknown as EstreeNode;
        } catch {
          return null;
        }

        const reads = selectPreloadedReads(
          collectDynamicReads(code, program),
          (entrySpecifier) => {
            const entryPath = entrySpecifier.startsWith('.')
              ? posix.join(posix.dirname(posixId), entrySpecifier)
              : normalizePath(entrySpecifier);
            if (
              !entryPath.startsWith(dictionariesRoot) ||
              !existsSync(entryPath)
            ) {
              return undefined;
            }

            return readQualifiedEntrySpecifiers(
              this.parse(readFileSync(entryPath, 'utf8'))
            );
          }
        );
        if (reads.length === 0) return null;

        preloadedReads.set(moduleId, reads);

        const magicString = new MagicString(code);
        magicString.append(
          `\nimport { registerDictionaryReadPreload as ${REGISTER_READ_IDENTIFIER} } from '${DICTIONARY_PRELOAD_RUNTIME_ID}';\n${buildReadPreloads(reads).join('\n')}\n`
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
  };
};
