import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { NodePath } from '@babel/core';
import { parse } from '@babel/parser';
import type * as BabelTypes from '@babel/types';
import {
  type CallerDescriptor,
  isRewritableCaller,
} from '@intlayer/config/callers';
import { type PruneContext, recordFieldUsage } from '../pruneContext';
import {
  ABSENT_VALUE,
  firstPathSegment,
  readStaticString,
  readObjectProperty,
} from '../staticAstReaders';
import {
  DEFAULT_COMPAT_NAMESPACE,
  findTranslationFunctionBinding,
  resolveNamespaceForAnalysis,
  resolveNamespaceForRewrite,
} from './namespaceResolution';

/**
 * Records which dictionaries compat calls read through the runtime dictionary
 * registry, so an optimized build keeps only those in `@intlayer/entry`.
 *
 * A call the optimize pass rewrites receives its dictionary through a direct
 * import and needs nothing here. The others name their dictionary in the id
 * (`$_('home.title')`), in a namespace argument (`getFixedT(locale, 'home')`)
 * or in a key prefix (`t('common:save')`). Any of those that is not static
 * marks the file as dynamic, and the whole registry is kept.
 */

/** Extensions tried when following a relative import to its source file. */
const RELATIVE_IMPORT_SUFFIXES = [
  '',
  '.ts',
  '.tsx',
  '.mts',
  '.js',
  '.jsx',
  '.mjs',
  '/index.ts',
  '/index.js',
];

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** String constants of the modules a source file imports, by import source. */
type ImportedStringConstants = Map<string, Map<string, string>>;

/**
 * Reads the `export const NAME = 'value'` of a source file; none when the file
 * cannot be read or parsed.
 */
const readExportedStringConstants = (
  babelTypes: typeof BabelTypes,
  importerFilePath: string,
  importSource: string
): Map<string, string> => {
  const constants = new Map<string, string>();
  const basePath = resolve(dirname(importerFilePath), importSource);

  for (const suffix of RELATIVE_IMPORT_SUFFIXES) {
    let sourceCode: string;
    try {
      sourceCode = readFileSync(`${basePath}${suffix}`, 'utf-8');
    } catch {
      continue;
    }
    // A comment or the literal prefix of a concatenation is not a binding.
    try {
      const { program } = parse(sourceCode, {
        sourceType: 'module',
        plugins: ['typescript', 'jsx'],
      });
      for (const statement of program.body) {
        if (!babelTypes.isExportNamedDeclaration(statement)) continue;
        const declaration = statement.declaration;
        if (!babelTypes.isVariableDeclaration(declaration, { kind: 'const' }))
          continue;
        for (const variable of declaration.declarations) {
          const value = readStaticString(babelTypes, variable.init);

          if (babelTypes.isIdentifier(variable.id) && value !== undefined) {
            constants.set(variable.id.name, value);
          }
        }
      }
    } catch {
      // Unparsable module: its constants stay unknown
    }
    return constants;
  }

  return constants;
};

/**
 * Value of an identifier bound to a string constant: a `const` of the same
 * file, or an `export const` of a relatively imported module
 * (`getFixedT(locale, COMPAT_NAMESPACE)`).
 *
 * @param importedConstants - Modules already read for this source file.
 */
const resolveStringConstant = (
  babelTypes: typeof BabelTypes,
  node: BabelTypes.Node,
  scopePath: NodePath,
  sourceFilePath: string,
  importedConstants: ImportedStringConstants
): string | undefined => {
  if (!babelTypes.isIdentifier(node)) return undefined;

  const binding = scopePath.scope.getBinding(node.name);
  if (!binding) return undefined;

  const bindingNode = binding.path.node;

  if (
    binding.kind === 'const' &&
    babelTypes.isVariableDeclarator(bindingNode)
  ) {
    return readStaticString(babelTypes, bindingNode.init);
  }

  if (
    binding.kind === 'module' &&
    babelTypes.isImportSpecifier(bindingNode) &&
    babelTypes.isImportDeclaration(binding.path.parent)
  ) {
    const importSource = binding.path.parent.source.value;
    if (!importSource.startsWith('.')) return undefined;

    const importedName = babelTypes.isIdentifier(bindingNode.imported)
      ? bindingNode.imported.name
      : bindingNode.imported.value;

    let constants = importedConstants.get(importSource);

    if (!constants) {
      constants = readExportedStringConstants(
        babelTypes,
        sourceFilePath,
        importSource
      );
      importedConstants.set(importSource, constants);
    }

    return constants.get(importedName);
  }

  return undefined;
};

/**
 * Dictionary named by the namespace prefix of a key, `'common:save'` →
 * `'common'`. `undefined` when the key carries no prefix.
 */
export const readNamespacePrefix = (
  key: string,
  namespaceSeparator: string
): string | undefined => {
  const separatorIndex = key.indexOf(namespaceSeparator);
  return separatorIndex > 0 ? key.slice(0, separatorIndex) : undefined;
};

/** Options of {@link createRegistryReadRecorder}. */
type RegistryReadRecorderOptions = {
  babelTypes: typeof BabelTypes;
  pruneContext: PruneContext;
  compatCallers: readonly CallerDescriptor[];
  sourceFilePath: string;
};

/** Registry-read recording for one source file. */
export type RegistryReadRecorder = {
  /** Records the dictionaries one compat call reads through the registry. */
  recordCall: (
    callArguments: BabelTypes.CallExpression['arguments'],
    descriptor: CallerDescriptor,
    callExpressionPath?: NodePath<BabelTypes.CallExpression>,
    namespaceOverride?: string
  ) => void;
  /**
   * Records a JSX element whose namespace attribute is absent
   * (`<Trans i18nKey="title" />`): it reads the namespace of a translator of
   * the same file, or the prefix of its id.
   */
  recordJsxWithoutNamespace: (
    descriptor: CallerDescriptor,
    idNode: BabelTypes.StringLiteral | undefined
  ) => void;
  /**
   * Scans a whole Vue / Svelte / Astro file, template included, for calls to
   * message-id callers: Babel only sees the script blocks.
   */
  scanSfcSource: (
    sfcSource: string,
    callersByLocalName: ReadonlyMap<string, CallerDescriptor>
  ) => void;
};

/**
 * Creates the registry-read recorder of one analysed file.
 */
export const createRegistryReadRecorder = ({
  babelTypes,
  pruneContext,
  compatCallers,
  sourceFilePath,
}: RegistryReadRecorderOptions): RegistryReadRecorder => {
  const registryUsage = pruneContext.dictionaryRegistryUsage;
  /** Static namespaces of the translators created in this file, by library. */
  const translatorNamespacesByLibrary = new Map<string, Set<string>>();

  // A single unresolved call prevents the optimizer from renaming the
  // import shared with every other call to the same local function.
  const keysByLocalName = new Map<string, Set<string>>();
  const unrewrittenLocalNames = new Set<string>();
  const importedConstants: ImportedStringConstants = new Map();

  const markDynamic = (): void => {
    registryUsage.filesWithDynamicReads.add(sourceFilePath);
  };

  const recordDictionary = (
    dictionaryKey: string,
    descriptor: CallerDescriptor
  ): void => {
    registryUsage.dictionaryKeys.add(dictionaryKey);
    if (descriptor.rootDictionaryKey) {
      registryUsage.fallbackDictionaryKeys.add(descriptor.rootDictionaryKey);
    }
  };

  /** Whether the library reads ids through `'self'` message-id callers. */
  const hasMessageIdCallers = (library: string): boolean =>
    compatCallers.some(
      (candidate) =>
        candidate.library === library &&
        candidate.translationFunction === 'self' &&
        candidate.namespaceSources.some(
          (source) => source.from === 'path-first-segment'
        )
    );

  /** A prefix takes precedence over the optional namespace in t(key, { ns }). */
  const recordTranslationKey = (
    callArguments: BabelTypes.CallExpression['arguments'],
    descriptor: CallerDescriptor,
    namespaceSeparator: string
  ): boolean => {
    const [keyNode, options] = callArguments;
    const staticKey = readStaticString(babelTypes, keyNode);
    // A leading quasi is enough for t(`common:${key}`).
    const leadingText =
      staticKey ??
      (babelTypes.isTemplateLiteral(keyNode)
        ? keyNode.quasis[0]?.value.cooked
        : undefined);
    const prefix =
      leadingText && readNamespacePrefix(leadingText, namespaceSeparator);
    const namespace =
      prefix ||
      (babelTypes.isObjectExpression(options)
        ? readObjectProperty(babelTypes, options, 'ns')
        : ABSENT_VALUE);

    if (namespace === undefined || (staticKey === undefined && !prefix)) {
      markDynamic();
      return true;
    }
    if (namespace === ABSENT_VALUE) return false;

    recordDictionary(namespace, descriptor);
    pruneContext.dictionariesSkippingFieldRename.add(namespace);
    const field = prefix
      ? staticKey?.slice(prefix.length + namespaceSeparator.length)
      : staticKey;
    recordFieldUsage(
      pruneContext,
      namespace,
      field ? new Set([firstPathSegment(field)]) : 'all'
    );
    return true;
  };

  /** Follows `t('common:save')` calls of the translator a call returns. */
  const recordTranslatorPrefixes = (
    callExpressionPath: NodePath<BabelTypes.CallExpression>,
    descriptor: CallerDescriptor,
    namespaceSeparator: string
  ): void => {
    const translationBinding = findTranslationFunctionBinding(
      babelTypes,
      callExpressionPath,
      descriptor.translationFunction
    );
    if (!translationBinding) return;

    for (const referencePath of translationBinding.referencePaths) {
      const parentNode = referencePath.parent;
      const isDirectCall =
        (babelTypes.isCallExpression(parentNode) ||
          babelTypes.isOptionalCallExpression(parentNode)) &&
        parentNode.callee === referencePath.node;

      if (!isDirectCall) continue;

      recordTranslationKey(
        parentNode.arguments,
        descriptor,
        namespaceSeparator
      );
    }
  };

  /** Call arguments with identifiers bound to string constants inlined. */
  const inlineStringConstants = (
    callArguments: BabelTypes.CallExpression['arguments'],
    callExpressionPath: NodePath<BabelTypes.CallExpression>
  ): BabelTypes.CallExpression['arguments'] =>
    callArguments.map((argument) => {
      const constantValue = resolveStringConstant(
        babelTypes,
        argument,
        callExpressionPath,
        sourceFilePath,
        importedConstants
      );
      return constantValue === undefined
        ? argument
        : babelTypes.stringLiteral(constantValue);
    });

  return {
    recordCall: (
      callArguments,
      descriptor,
      callExpressionPath,
      namespaceOverride
    ) => {
      const isRewritable = isRewritableCaller(descriptor);
      const resolvedArguments = callExpressionPath
        ? inlineStringConstants(callArguments, callExpressionPath)
        : callArguments;
      // No source at all (`useIntl()`, `useLingui()`): the root scope.
      const namespace =
        namespaceOverride ??
        (descriptor.namespaceSources.length === 0
          ? ABSENT_VALUE
          : resolveNamespaceForAnalysis(
              babelTypes,
              resolvedArguments,
              descriptor.namespaceSources
            ));

      const { namespaceSeparator } = descriptor;
      if (namespaceSeparator) {
        if (callExpressionPath) {
          recordTranslatorPrefixes(
            callExpressionPath,
            descriptor,
            namespaceSeparator
          );
        }
        if (
          descriptor.translationFunction === 'self' &&
          recordTranslationKey(
            resolvedArguments,
            descriptor,
            namespaceSeparator
          )
        ) {
          return;
        }
      }

      // Not static: a rewritable call is then left to the registry too.
      if (namespace === undefined) {
        markDynamic();
        return;
      }

      if (namespace === ABSENT_VALUE) {
        if (descriptor.allowRootScope) {
          // `useIntl()` / `useLingui()`: the ids reach message-id callers,
          // recorded on their own. `useTranslations()`: they reach the
          // returned function, keyed at runtime.
          if (!hasMessageIdCallers(descriptor.library)) markDynamic();
          else if (descriptor.rootDictionaryKey) {
            registryUsage.fallbackDictionaryKeys.add(
              descriptor.rootDictionaryKey
            );
          }
          return;
        }

        if (isRewritable) return;

        const readsIdSegment = descriptor.namespaceSources.some(
          (source) => source.from === 'path-first-segment'
        );
        // `$_()` without an id reads nothing; `getFixedT(locale)` reads the
        // default namespace.
        if (!readsIdSegment) {
          recordDictionary(DEFAULT_COMPAT_NAMESPACE, descriptor);
        }
        return;
      }

      const dictionaryKey = firstPathSegment(namespace);

      if (namespaceSeparator) {
        const namespaces =
          translatorNamespacesByLibrary.get(descriptor.library) ?? new Set();
        namespaces.add(dictionaryKey);
        translatorNamespacesByLibrary.set(descriptor.library, namespaces);
      }

      if (!isRewritable) {
        recordDictionary(dictionaryKey, descriptor);
        return;
      }

      const callee = callExpressionPath?.node.callee;
      if (!babelTypes.isIdentifier(callee)) return;

      const keys = keysByLocalName.get(callee.name) ?? new Set<string>();
      keys.add(dictionaryKey);
      keysByLocalName.set(callee.name, keys);
      // The analyzer can inline a namespace constant, but the optimizer
      // only rewrites literal arguments. Keep the sibling calls as well.
      if (!resolveNamespaceForRewrite(babelTypes, callArguments, descriptor)) {
        unrewrittenLocalNames.add(callee.name);
      }
      if (unrewrittenLocalNames.has(callee.name)) {
        for (const key of keys) recordDictionary(key, descriptor);
      }
    },

    recordJsxWithoutNamespace: (descriptor, idNode) => {
      const { namespaceSeparator } = descriptor;
      const staticId = idNode?.value;

      if (namespaceSeparator && staticId !== undefined) {
        const prefix = readNamespacePrefix(staticId, namespaceSeparator);
        if (prefix) {
          recordDictionary(prefix, descriptor);
          return;
        }
      }

      const translatorNamespaces = translatorNamespacesByLibrary.get(
        descriptor.library
      );
      if (!translatorNamespaces || translatorNamespaces.size === 0) {
        markDynamic();
        return;
      }

      for (const namespace of translatorNamespaces) {
        recordDictionary(namespace, descriptor);
      }
    },

    scanSfcSource: (sfcSource, callersByLocalName) => {
      for (const [localName, descriptor] of callersByLocalName) {
        if (isRewritableCaller(descriptor)) continue;
        if (
          !descriptor.namespaceSources.some(
            (source) => source.from === 'path-first-segment'
          )
        ) {
          continue;
        }

        // `_('home.title')` or the store form `$_('home.title')`
        const callPattern = new RegExp(
          `(?<![\\w$.])\\$?${escapeRegExp(localName)}\\s*\\(\\s*`,
          'g'
        );

        for (const match of sfcSource.matchAll(callPattern)) {
          const argumentText = sfcSource.slice(
            match.index + match[0].length,
            match.index + match[0].length + 512
          );
          const dictionaryKey = readSfcCallDictionaryKey(argumentText);

          if (dictionaryKey === null) continue;
          if (dictionaryKey === undefined) markDynamic();
          else {
            recordDictionary(dictionaryKey, descriptor);
            // Template reads are invisible to Babel's script analysis.
            pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
            recordFieldUsage(pruneContext, dictionaryKey, 'all');
          }
        }
      }
    },
  };
};

/**
 * Dictionary named by the first argument of a message-id call found in SFC
 * text: `'home.title'` or `{ id: 'home.title' }` → `'home'`. `null` for a
 * call without arguments, `undefined` for a dynamic id.
 */
export const readSfcCallDictionaryKey = (
  argumentText: string
): string | null | undefined => {
  if (argumentText.startsWith(')')) return null;

  const idText =
    /^(['"])([^'"\\\n]*)\1\s*[,)]/.exec(argumentText)?.[2] ??
    /^\{\s*id\s*:\s*(['"])([^'"\\\n]*)\1\s*[,}]/.exec(argumentText)?.[2];
  if (idText !== undefined) return firstPathSegment(idText);

  // `$_(`home.${key}`)`: a leading quasi with a dot still names it.
  const templateText = /^`([^`$\\]*)/.exec(argumentText)?.[1];
  if (templateText !== undefined) {
    const isWholeLiteral = argumentText.startsWith(`\`${templateText}\``);
    if (
      templateText.includes('.') ||
      (isWholeLiteral &&
        /^\s*[,)]/.test(argumentText.slice(templateText.length + 2)))
    ) {
      return firstPathSegment(templateText);
    }
  }

  return undefined;
};
