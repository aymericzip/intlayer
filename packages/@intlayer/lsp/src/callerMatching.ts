import {
  ALL_CALLERS,
  type CallerDescriptor,
  CALLERS_BY_NAME,
  type CallerValueSource,
  isCallerActive,
} from './callers';
import { EDITOR_CALLERS } from './callers/editorCallers';
import { escapeRegularExpression } from './escapeRegularExpression';
import {
  getObjectPropertyString,
  getStaticStringValue,
  type OxcNode,
} from './oxcUtils';

/**
 * The shared registry plus the callers only the editor tooling resolves,
 * by caller name.
 */
const ANALYZED_CALLERS_BY_NAME = new Map(CALLERS_BY_NAME);

for (const descriptor of EDITOR_CALLERS) {
  ANALYZED_CALLERS_BY_NAME.set(descriptor.callerName, [
    ...(ANALYZED_CALLERS_BY_NAME.get(descriptor.callerName) ?? []),
    descriptor,
  ]);
}

/**
 * What a file must spell to use any caller: its name or, for the generic names
 * gated by an import (`t`, `_`), one of the modules it comes from.
 */
const CALLER_EVIDENCE_PATTERN = new RegExp(
  `(?<!\\w)(?:${[
    ...new Set(
      [...ANALYZED_CALLERS_BY_NAME.values()]
        .flat()
        .flatMap(({ requiresImport, importSources, callerName }) =>
          requiresImport ? importSources : [callerName]
        )
    ),
  ]
    .map(escapeRegularExpression)
    .join('|')})(?!\\w)`
);

/** Cheap text check that spares parsing the files using no caller at all. */
export const mayUseCallers = (text: string): boolean =>
  CALLER_EVIDENCE_PATTERN.test(text);

/**
 * Resolve a value source against a call expression's arguments.
 */
const readValueSource = (
  callNode: OxcNode,
  source: CallerValueSource
): string | null => {
  const argumentsList = callNode['arguments'] as OxcNode[] | undefined;

  switch (source.from) {
    case 'argument':
      return getStaticStringValue(argumentsList?.[source.index]);
    case 'option':
      return getObjectPropertyString(
        argumentsList?.[source.argumentIndex],
        source.property
      );
    case 'fixed':
      return source.value;
    case 'path-first-segment':
      // Resolved from the message id at usage time, not from the call shape.
      return null;
  }
};

/** Read the first matching value from a list of sources. */
export const readValueSources = (
  callNode: OxcNode,
  sources: CallerValueSource[] | undefined
): string | null => {
  for (const source of sources ?? []) {
    const value = readValueSource(callNode, source);

    if (value !== null) return value;
  }

  return null;
};

/**
 * Apply nested-namespace semantics: for descriptors flagged
 * `nestedNamespace`, a dotted namespace is split at the first `.` into the
 * dictionary key and a key-prefix path (next-intl:
 * `useTranslations('about.counter')` → dictionary `about`, prefix
 * `['counter']`).
 */
export const splitNestedNamespace = (
  descriptor: CallerDescriptor,
  rawNamespace: string
): { dictionaryKey: string; prefixPath: string[] } => {
  if (!descriptor.nestedNamespace || !rawNamespace.includes('.')) {
    return { dictionaryKey: rawNamespace, prefixPath: [] };
  }

  const segments = rawNamespace.split('.');

  return { dictionaryKey: segments[0]!, prefixPath: segments.slice(1) };
};

/**
 * Return the caller name matched by a call/tagged-template callee: the bare
 * identifier name, or the property name of a member expression when the
 * descriptor allows method matching.
 */
export const getCalleeName = (
  calleeNode: OxcNode | undefined
): { name: string; isMethod: boolean } | null => {
  if (!calleeNode) return null;

  if (calleeNode['type'] === 'Identifier') {
    return { name: calleeNode['name'] as string, isMethod: false };
  }

  if (
    calleeNode['type'] === 'MemberExpression' &&
    calleeNode['computed'] !== true
  ) {
    const propertyNode = calleeNode['property'] as OxcNode | undefined;

    if (propertyNode?.['type'] === 'Identifier') {
      return { name: propertyNode['name'] as string, isMethod: true };
    }
  }

  return null;
};

/**
 * The whole-file catalog a library falls back to when an id-derived key names
 * no dictionary, declared on any of its callers (`useLingui` → `messages`).
 */
export const getLibraryRootDictionaryKey = (
  library: CallerDescriptor['library']
): string | undefined =>
  ALL_CALLERS.find(
    (candidate) =>
      candidate.library === library && candidate.rootDictionaryKey !== undefined
  )?.rootDictionaryKey;

/** An aliased named import: `import { useTranslation as useT } from 'x'`. */
type ImportAlias = { importedName: string; source: string };

/** The import declarations of a file. */
export type FileImports = {
  /** Every module specifier. */
  sources: Set<string>;
  /** Module specifier of each imported local name. */
  sourcesByLocalName: Map<string, string>;
  /** Named imports bound to another local name. */
  aliases: Map<string, ImportAlias>;
};

/** Collect the module specifiers, local names and aliases of the imports. */
export const collectFileImports = (program: OxcNode): FileImports => {
  const imports: FileImports = {
    sources: new Set(),
    sourcesByLocalName: new Map(),
    aliases: new Map(),
  };

  for (const statement of (program['body'] as OxcNode[]) ?? []) {
    if (statement['type'] !== 'ImportDeclaration') continue;

    const source = (statement['source'] as OxcNode | undefined)?.['value'];

    if (typeof source !== 'string') continue;

    imports.sources.add(source);

    for (const specifier of (statement['specifiers'] as OxcNode[]) ?? []) {
      const localName = (specifier['local'] as OxcNode | undefined)?.['name'];

      if (typeof localName !== 'string') continue;

      imports.sourcesByLocalName.set(localName, source);

      if (specifier['type'] !== 'ImportSpecifier') continue;

      const importedNode = specifier['imported'] as OxcNode | undefined;
      const importedName = importedNode?.['name'] ?? importedNode?.['value'];

      if (typeof importedName === 'string' && importedName !== localName) {
        imports.aliases.set(localName, { importedName, source });
      }
    }
  }

  return imports;
};

/**
 * The active callers the local identifier `localName` may name, in registry
 * order: directly, or as an aliased import of a caller from one of its modules
 * (`import { useTranslation as useT } from 'react-i18next'`).
 */
export const getCallersByLocalName = (
  imports: FileImports,
  localName: string
): CallerDescriptor[] => {
  const importAlias = imports.aliases.get(localName);
  const descriptors = ANALYZED_CALLERS_BY_NAME.get(
    importAlias?.importedName ?? localName
  );

  return (
    descriptors?.filter(
      (descriptor) =>
        isCallerActive(descriptor, imports.sources) &&
        (!importAlias || descriptor.importSources.includes(importAlias.source))
    ) ?? []
  );
};

/** The active callers a call's callee may name, in registry order. */
export const getCallersOfCallee = (
  imports: FileImports,
  callee: { name: string; isMethod: boolean }
): CallerDescriptor[] =>
  callee.isMethod
    ? (ANALYZED_CALLERS_BY_NAME.get(callee.name)?.filter(
        (descriptor) =>
          descriptor.matchAsMethod &&
          isCallerActive(descriptor, imports.sources)
      ) ?? [])
    : getCallersByLocalName(imports, callee.name);

/**
 * Resolve the dictionary key declared by a single call-expression node when
 * it matches any registered non-self caller (`useIntlayer("key")`,
 * `useI18n({ namespace })`, …). Used for on-the-fly checks where the full
 * file analysis is not needed (e.g. completion context).
 *
 * @param callNode - A candidate CallExpression node.
 */
export const matchCallNamespace = (callNode: OxcNode): string | null => {
  if (callNode['type'] !== 'CallExpression') return null;

  const callee = getCalleeName(callNode['callee'] as OxcNode | undefined);

  if (!callee) return null;

  for (const descriptor of ALL_CALLERS) {
    if (descriptor.translationFunction === 'self') continue;

    if (descriptor.callerName !== callee.name) continue;

    if (callee.isMethod && !descriptor.matchAsMethod) continue;

    const namespaceValue = readValueSources(
      callNode,
      descriptor.namespaceSources
    );

    if (namespaceValue !== null) {
      return splitNestedNamespace(descriptor, namespaceValue).dictionaryKey;
    }
  }

  return null;
};
