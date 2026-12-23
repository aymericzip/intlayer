import type * as BabelTypes from '@babel/types';
import type { CallerDescriptor } from '@intlayer/config/callers';
import { getNestedDictionaryGraph } from '@intlayer/core/dictionaryManipulator';
import type { Dictionary, ImportMode } from '@intlayer/types/dictionary';
import { readNamespacePrefix } from './compat/registryUsage';
import type { DictionaryRegistryUsage } from './pruneContext';

/**
 * Which dictionaries the runtime registry (`@intlayer/entry`) of an optimized
 * build holds, when compat calls the optimize pass cannot rewrite still read
 * from it.
 */

/** Options of {@link resolveDictionaryRegistryKeys}. */
export type ResolveDictionaryRegistryKeysOptions = {
  /** Compat descriptors of the build. */
  compatCallers: readonly CallerDescriptor[];
  /** What the usage analysis recorded. */
  registryUsage: DictionaryRegistryUsage;
  /** Every built dictionary. */
  dictionaries: readonly Dictionary[];
  /** Effective import mode of each dictionary key. */
  dictionaryModeMap?: Readonly<Record<string, ImportMode | undefined>>;
};

/** Matches i18next nesting, `$t(common:save)`, and captures its key. */
const NESTING_PATTERN = /\$t\(\s*['"]?([^,)'"]*)/g;

const isLoadedOnDemand = (importMode: ImportMode | undefined): boolean =>
  importMode === 'dynamic' || importMode === 'fetch';

/**
 * Dictionaries that i18next nesting (`$t(common:save)`) inside the content of
 * `dictionary` reads, or `undefined` when one is built at runtime
 * (`$t({{key}})`).
 */
const readNestingNamespaces = (
  dictionary: Dictionary,
  namespaceSeparators: ReadonlySet<string>
): Set<string> | undefined => {
  const serializedContent = JSON.stringify(dictionary.content ?? null);
  const namespaces = new Set<string>();

  for (const [, nestedKey = ''] of serializedContent.matchAll(
    NESTING_PATTERN
  )) {
    if (nestedKey.includes('{{')) return undefined;

    for (const separator of namespaceSeparators) {
      const prefix = readNamespacePrefix(nestedKey, separator);
      if (prefix) namespaces.add(prefix);
    }
  }

  return namespaces;
};

/**
 * Resolves the dictionary keys the registry keeps.
 *
 * Only the dictionaries named by compat calls left to the registry, plus their
 * `nest()` and `$t(ns:key)` targets. Every statically loaded dictionary is
 * kept instead when an id or namespace is dynamic, when a named key is no
 * dictionary (the runtime then searches them all), or when a library reads
 * the registry outside its call sites (`readsRegistryOutsideCallSites`).
 *
 * Dictionaries loaded on demand (`dynamic` / `fetch` import mode) stay out
 * unless a call site names them: the registry would pull them into the main
 * bundle.
 *
 * @returns The keys to keep, sorted.
 */
export const resolveDictionaryRegistryKeys = ({
  compatCallers,
  registryUsage,
  dictionaries,
  dictionaryModeMap = {},
}: ResolveDictionaryRegistryKeysOptions): string[] => {
  const dictionariesByKey = new Map<string, Dictionary[]>();
  for (const dictionary of dictionaries) {
    if (typeof dictionary.key !== 'string') continue;

    const sameKeyDictionaries = dictionariesByKey.get(dictionary.key) ?? [];
    sameKeyDictionaries.push(dictionary);
    dictionariesByKey.set(dictionary.key, sameKeyDictionaries);
  }

  const namespaceSeparators = new Set(
    compatCallers.flatMap((descriptor) =>
      descriptor.namespaceSeparator ? [descriptor.namespaceSeparator] : []
    )
  );

  const namedKeys = new Set(
    [...registryUsage.dictionaryKeys].filter((key) =>
      dictionariesByKey.has(key)
    )
  );
  for (const fallbackKey of registryUsage.fallbackDictionaryKeys) {
    if (dictionariesByKey.has(fallbackKey)) namedKeys.add(fallbackKey);
  }

  const namesUnknownKey = [...registryUsage.dictionaryKeys].some(
    (key) => !dictionariesByKey.has(key)
  );
  const keepsEveryDictionary =
    registryUsage.filesWithDynamicReads.size > 0 ||
    namesUnknownKey ||
    compatCallers.some(
      (descriptor) => descriptor.readsRegistryOutsideCallSites
    );

  const everyStaticKey = (): Set<string> =>
    new Set(
      [...dictionariesByKey.keys()].filter(
        (key) => namedKeys.has(key) || !isLoadedOnDemand(dictionaryModeMap[key])
      )
    );

  if (keepsEveryDictionary) return [...everyStaticKey()].sort();

  const nestedDictionaryGraph = getNestedDictionaryGraph(dictionaries);
  const keptKeys = new Set<string>();
  const pendingKeys = [...namedKeys];

  while (pendingKeys.length > 0) {
    const dictionaryKey = pendingKeys.pop();
    if (dictionaryKey === undefined || keptKeys.has(dictionaryKey)) continue;
    if (!dictionariesByKey.has(dictionaryKey)) continue;

    keptKeys.add(dictionaryKey);
    pendingKeys.push(...(nestedDictionaryGraph.get(dictionaryKey) ?? []));

    if (namespaceSeparators.size === 0) continue;

    for (const dictionary of dictionariesByKey.get(dictionaryKey) ?? []) {
      const nestingNamespaces = readNestingNamespaces(
        dictionary,
        namespaceSeparators
      );
      if (!nestingNamespaces) return [...everyStaticKey()].sort();
      pendingKeys.push(...nestingNamespaces);
    }
  }

  return [...keptKeys].sort();
};

/**
 * Keeps only `dictionaryKeys` in a generated dictionaries entry module:
 *
 * ```js
 * import _a from '../dictionary/home.json' with { type: 'json' };
 * import _b from '../dictionary/about.json' with { type: 'json' };
 * const dictionaries = { "home": _a, "about": _b };
 * ```
 *
 * The properties of the other keys are dropped from the map, and so are the
 * imports only they used, so the bundler leaves those dictionaries out.
 */
export const filterDictionariesEntry = (
  babelTypes: typeof BabelTypes,
  program: BabelTypes.Program,
  dictionaryKeys: readonly string[]
): void => {
  const keptKeys = new Set(dictionaryKeys);
  const removedBindings = new Set<string>();

  for (const statement of program.body) {
    if (!babelTypes.isVariableDeclaration(statement)) continue;

    for (const declarator of statement.declarations) {
      if (!babelTypes.isObjectExpression(declarator.init)) continue;

      declarator.init.properties = declarator.init.properties.filter(
        (property) => {
          if (!babelTypes.isObjectProperty(property)) return true;

          const propertyKey = babelTypes.isStringLiteral(property.key)
            ? property.key.value
            : babelTypes.isIdentifier(property.key)
              ? property.key.name
              : undefined;
          if (propertyKey === undefined || keptKeys.has(propertyKey)) {
            return true;
          }

          if (babelTypes.isIdentifier(property.value)) {
            removedBindings.add(property.value.name);
          }
          return false;
        }
      );
    }
  }

  program.body = program.body.filter(
    (statement) =>
      !babelTypes.isImportDeclaration(statement) ||
      statement.specifiers.length === 0 ||
      !statement.specifiers.every((specifier) =>
        removedBindings.has(specifier.local.name)
      )
  );
};
