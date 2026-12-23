import {
  collectFileImports,
  type FileImports,
  getCalleeName,
  getCallersByLocalName,
  getCallersOfCallee,
  getLibraryRootDictionaryKey,
  mayUseCallers,
  readValueSources,
  splitNestedNamespace,
} from './callerMatching';
import type { CallerDescriptor } from './callers';
import { memoizeByText } from './memoizeByText';
import {
  collectNamespaceReferencesInNodes,
  type NamespaceReference,
} from './namespaceReferences';
import {
  type AstIndex,
  getObjectPropertyString,
  getPropertyKeyName,
  getStaticStringValue,
  indexAst,
  nodeEnd,
  nodeStart,
  type OxcNode,
  parseText,
} from './oxcUtils';

export { matchCallNamespace } from './callerMatching';
export type { NamespaceReference } from './namespaceReferences';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

/** How a message usage appears in source code. */
export type MessageUsageKind =
  /** Translation-function or self call: `t('title')`, `formatMessage({ id })`. */
  | 'call'
  /** Member access / bare reference on a content object: `content.title`. */
  | 'member'
  /** Destructured content field: `const { title } = useIntlayer('home')`. */
  | 'destructure'
  /** JSX message component: `<FormattedMessage id="home.title" />`. */
  | 'jsx'
  /** Tagged template: lingui's ``t`Hello` ``. */
  | 'tagged-template'
  /** The caller call itself (dictionary-level usage): `useIntlayer('home')`. */
  | 'namespace';

/**
 * One resolved translation usage inside a source file: which dictionary and
 * field it reads, and the text span it occupies.
 */
export type MessageUsage = {
  /** The intlayer dictionary key the usage reads from. */
  dictionaryKey: string;
  /**
   * Path of content fields from the dictionary root. Empty for
   * dictionary-level usages (`namespace` kind, or a bare content variable).
   */
  fieldPath: string[];
  /**
   * Spans of each `fieldPath` segment, aligned by index, when the segments
   * are addressable in source (member chains). Used to trim the path to the
   * segment under the cursor.
   */
  fieldSpans?: { start: number; end: number }[];
  /** Start offset of the usage expression. */
  start: number;
  /** End offset of the usage expression. */
  end: number;
  kind: MessageUsageKind;
  /** The caller that produced the usage, e.g. `'useTranslations'`. */
  callerName: string;
  /** The library the caller belongs to, e.g. `'next-intl'` or `'intlayer'`. */
  library: string;
  /** Module specifier the caller was imported from, when resolvable. */
  moduleSource?: string;
  /**
   * `true` when `dictionaryKey` is the first segment of the message id (root
   * scope, `path-first-segment` callers) rather than a declared namespace.
   */
  isNamespaceFromMessageId?: boolean;
  /**
   * `true` for `member` usages that are a bare reference to a bound variable
   * (`{greet}` in JSX after `const { greet } = useIntlayer(…)`) — the field
   * name itself is not spelled at the usage site. Excluded from
   * find-references results but kept for decorations and hover.
   */
  isBareReference?: boolean;
  /**
   * Span of the computed access that reads below `fieldPath` with a key known
   * only at runtime (`errors[error.code]`): any field under `fieldPath` may be
   * read there.
   */
  dynamicAccess?: { start: number; end: number };
};

// ---------------------------------------------------------------------------
// Internal binding models
// ---------------------------------------------------------------------------

/**
 * Variable holding a translation function (`t`) with a bound namespace.
 * `dictionaryKey` is `null` for root-scope translators (`useTranslations()`
 * without a namespace) — the dictionary is then the first dot-segment of
 * each message id.
 */
type TranslatorBinding = BindingScope & {
  dictionaryKey: string | null;
  keyPrefix: string[];
  descriptor: CallerDescriptor;
  moduleSource?: string;
};

/** Variable holding dictionary content (or a field subtree of it). */
type ContentBinding = BindingScope & {
  dictionaryKey: string;
  basePath: string[];
  descriptor: CallerDescriptor;
  moduleSource?: string;
};

/**
 * Class field holding dictionary content: `content = useIntlayer('app')`.
 * Read as `this.content` in the class body, and as a bare `content` in the
 * class decorators (Angular component templates).
 */
type ClassFieldBinding = ContentBinding & {
  /** Spans of the class decorators, where the field is read bare. */
  decoratorSpans: { start: number; end: number }[];
};

/**
 * Where a binding is visible. Two components in the same file routinely bind
 * the same variable name to different dictionaries:
 *
 *   const Page = () => { const content = useIntlayer('benchmark'); … }
 *   const App  = () => { const content = useIntlayer('app'); … }
 *
 * Without a scope, the second declaration would shadow the first and every
 * usage in the file would resolve to the last dictionary declared.
 */
type BindingScope = {
  /** Span of the function (or the program) the declaration lives in. */
  scopeStart: number;
  scopeEnd: number;
  /** End offset of the declaration itself — usages before it are not bound. */
  declarationEnd: number;
};

/**
 * Property names that are framework accessors rather than content fields
 * (react `.value`, vue refs `.value`, editor `.raw`/`.use`): they are skipped
 * when building field paths.
 */
export const ACCESSOR_PROPERTY_NAMES: ReadonlySet<string> = new Set([
  'value',
  'raw',
  'use',
]);

// ---------------------------------------------------------------------------
// Match helpers
// ---------------------------------------------------------------------------

/**
 * The message id of a self caller: either the first string argument or the
 * `id` property of a descriptor-object first argument
 * (`formatMessage({ id: 'home.title' })`, `i18n._({ id: '…' })`).
 */
const getSelfCallMessageId = (callNode: OxcNode): string | null => {
  const argumentsList = callNode['arguments'] as OxcNode[] | undefined;
  const firstArgument = argumentsList?.[0];

  if (!firstArgument) return null;

  return (
    getStaticStringValue(firstArgument) ??
    getObjectPropertyString(firstArgument, 'id')
  );
};

/** A message id split into the dictionary it reads and the field path. */
type ResolvedMessageId = Pick<
  MessageUsage,
  'dictionaryKey' | 'fieldPath' | 'isNamespaceFromMessageId'
>;

/**
 * Split a message id into dictionary key + field path according to the
 * descriptor semantics.
 */
const resolveMessageId = (
  descriptor: CallerDescriptor,
  fixedDictionaryKey: string | null,
  messageId: string
): ResolvedMessageId | null => {
  if (fixedDictionaryKey !== null) {
    return {
      dictionaryKey: fixedDictionaryKey,
      fieldPath: descriptor.flatKey ? [messageId] : messageId.split('.'),
    };
  }

  const usesPathFirstSegment = descriptor.namespaceSources.some(
    (source) => source.from === 'path-first-segment'
  );

  if (!usesPathFirstSegment) return null;

  const segments = messageId.split('.');

  if (!segments[0]) return null;

  // A single-segment id names no dictionary: it lives in the library's
  // whole-file catalog (lingui's `messages`), id kept intact.
  if (segments.length === 1) {
    const rootDictionaryKey = getLibraryRootDictionaryKey(descriptor.library);

    return rootDictionaryKey
      ? { dictionaryKey: rootDictionaryKey, fieldPath: [messageId] }
      : {
          dictionaryKey: segments[0],
          fieldPath: [],
          isNamespaceFromMessageId: true,
        };
  }

  return {
    dictionaryKey: segments[0],
    fieldPath: segments.slice(1),
    isNamespaceFromMessageId: true,
  };
};

/**
 * Split a namespace-less message id at its first dot: the first segment is the
 * dictionary key, the rest the field path (`'home.hero.title'` → `home`,
 * `['hero', 'title']`).
 */
const splitMessageIdAtFirstSegment = (
  messageId: string
): ResolvedMessageId | null => {
  const [dictionaryKey, ...fieldPath] = messageId.split('.');

  return dictionaryKey
    ? { dictionaryKey, fieldPath, isNamespaceFromMessageId: true }
    : null;
};

/**
 * i18next-style `ns:key` ids override the bound namespace:
 * `t('about:title')` reads the `about` dictionary even when the translator
 * was created with another namespace.
 */
const splitNamespacePrefixedId = (
  messageId: string
): { namespaceOverride: string | null; messagePath: string } => {
  const separatorIndex = messageId.indexOf(':');

  if (separatorIndex <= 0) {
    return { namespaceOverride: null, messagePath: messageId };
  }

  return {
    namespaceOverride: messageId.slice(0, separatorIndex),
    messagePath: messageId.slice(separatorIndex + 1),
  };
};

// ---------------------------------------------------------------------------
// Analyzer
// ---------------------------------------------------------------------------

/** Unwrap `await expression` down to the awaited expression. */
const unwrapAwait = (node: OxcNode | undefined): OxcNode | undefined =>
  node?.['type'] === 'AwaitExpression'
    ? (node['argument'] as OxcNode | undefined)
    : node;

type AnalyzerState = {
  usages: MessageUsage[];
  /** Bindings are keyed by variable name, then by declaration (see BindingScope). */
  translatorBindings: Map<string, TranslatorBinding[]>;
  contentBindings: Map<string, ContentBinding[]>;
  classFieldBindings: Map<string, ClassFieldBinding[]>;
  imports: FileImports;
  program: OxcNode;
} & AstIndex;

/** Node types that open a new binding scope. */
const SCOPE_NODE_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
  'ClassMethod',
  'ObjectMethod',
  'StaticBlock',
  'Program',
]);

/**
 * Span of the nearest enclosing function — the region a declaration is
 * visible in. Falls back to the whole program for module-level declarations.
 */
const getEnclosingScope = (
  state: AnalyzerState,
  node: OxcNode
): { scopeStart: number; scopeEnd: number } => {
  let current: OxcNode | undefined = node;

  while (current) {
    if (SCOPE_NODE_TYPES.has(current['type'] as string)) {
      return { scopeStart: nodeStart(current), scopeEnd: nodeEnd(current) };
    }
    current = state.parentMap.get(current);
  }

  return {
    scopeStart: nodeStart(state.program),
    scopeEnd: nodeEnd(state.program),
  };
};

const addBinding = <T>(
  bindings: Map<string, T[]>,
  variableName: string,
  binding: T
): void => {
  const existing = bindings.get(variableName);

  if (existing) {
    existing.push(binding);
  } else {
    bindings.set(variableName, [binding]);
  }
};

/**
 * The binding a variable resolves to at `offset`: the innermost scope that
 * contains the offset, among declarations that precede it.
 */
const resolveBinding = <T extends BindingScope>(
  bindings: Map<string, T[]>,
  variableName: string,
  offset: number
): T | undefined => {
  const candidates = bindings.get(variableName);

  if (!candidates) return undefined;

  let best: T | undefined;

  for (const candidate of candidates) {
    if (offset < candidate.scopeStart || offset > candidate.scopeEnd) continue;

    // A usage textually before its declaration belongs to an outer binding.
    if (offset < candidate.declarationEnd) continue;

    // Innermost scope wins; on equal scopes the latest declaration wins.
    if (
      !best ||
      candidate.scopeStart > best.scopeStart ||
      (candidate.scopeStart === best.scopeStart &&
        candidate.declarationEnd > best.declarationEnd)
    ) {
      best = candidate;
    }
  }

  return best;
};

/**
 * Find the descriptor matching a call (or tagged template) callee among the
 * active descriptors.
 */
const matchDescriptorForCallee = (
  state: AnalyzerState,
  calleeNode: OxcNode | undefined,
  filter?: (descriptor: CallerDescriptor) => boolean
): CallerDescriptor | null => {
  const callee = getCalleeName(calleeNode);

  if (!callee) return null;

  // An imported store read through `$` takes precedence over a caller that
  // happens to share the prefixed name (svelte-i18n `$t` vs vue-i18n `$t`).
  const storeName = getSvelteStoreName(state, callee);
  const descriptors = [
    ...(storeName ? getCallersByLocalName(state.imports, storeName) : []),
    ...getCallersOfCallee(state.imports, callee),
  ];

  return (
    descriptors.find((descriptor) => !filter || filter(descriptor)) ?? null
  );
};

/**
 * Svelte auto-subscribes an imported store through a `$` prefix:
 * `import { _ } from 'svelte-i18n'` is read as `$_('home.title')`. Returns the
 * store's imported name for such a callee.
 */
const getSvelteStoreName = (
  state: AnalyzerState,
  callee: { name: string; isMethod: boolean }
): string | null => {
  if (callee.isMethod || !callee.name.startsWith('$')) return null;

  const storeName = callee.name.slice(1);

  return state.imports.sourcesByLocalName.has(storeName) ? storeName : null;
};

/** The module specifier a caller local name was imported from, if any. */
const getModuleSource = (
  state: AnalyzerState,
  descriptor: CallerDescriptor
): string | undefined =>
  state.imports.sourcesByLocalName.get(descriptor.callerName) ??
  [...state.imports.aliases.values()].find(
    (importAlias) =>
      importAlias.importedName === descriptor.callerName &&
      descriptor.importSources.includes(importAlias.source)
  )?.source;

/**
 * Recursively register a content destructure pattern: each property key is a
 * field usage, each bound identifier becomes a content binding, and nested
 * patterns extend the field path.
 *
 *   const { searchInput: { text: alias } } = useIntlayer('key')
 *   → usages: ['searchInput'], ['searchInput', 'text']
 *   → binding: alias → ['searchInput', 'text']
 */
const collectContentDestructure = (
  state: AnalyzerState,
  pattern: OxcNode,
  dictionaryKey: string,
  basePath: string[],
  descriptor: CallerDescriptor,
  moduleSource: string | undefined,
  scope: BindingScope
): void => {
  for (const property of (pattern['properties'] as OxcNode[]) ?? []) {
    const propertyType = property['type'] as string;

    if (propertyType !== 'Property' && propertyType !== 'ObjectProperty') {
      continue;
    }

    const keyNode = property['key'] as OxcNode | undefined;
    const fieldName = getPropertyKeyName(keyNode);

    if (!keyNode || !fieldName) continue;

    const fieldPath = [...basePath, fieldName];

    state.usages.push({
      dictionaryKey,
      fieldPath,
      start: nodeStart(keyNode),
      end: nodeEnd(keyNode),
      kind: 'destructure',
      callerName: descriptor.callerName,
      library: descriptor.library,
      moduleSource,
    });

    // Unwrap default values: { title = fallback }
    let valueNode = property['value'] as OxcNode | undefined;

    if (valueNode?.['type'] === 'AssignmentPattern') {
      valueNode = valueNode['left'] as OxcNode | undefined;
    }

    if (valueNode?.['type'] === 'Identifier') {
      addBinding(state.contentBindings, valueNode['name'] as string, {
        dictionaryKey,
        basePath: fieldPath,
        descriptor,
        moduleSource,
        ...scope,
      });
    } else if (valueNode?.['type'] === 'ObjectPattern') {
      collectContentDestructure(
        state,
        valueNode,
        dictionaryKey,
        fieldPath,
        descriptor,
        moduleSource,
        scope
      );
    }
  }
};

const CLASS_NODE_TYPES = new Set(['ClassDeclaration', 'ClassExpression']);

/**
 * Register a content class field: `content = useIntlayer('app')`. The field
 * is visible across the whole class, decorators included.
 */
const collectClassFieldBinding = (
  state: AnalyzerState,
  propertyNode: OxcNode
): void => {
  const keyNode = propertyNode['key'] as OxcNode | undefined;
  const initializer = unwrapAwait(propertyNode['value'] as OxcNode | undefined);

  if (
    propertyNode['computed'] === true ||
    keyNode?.['type'] !== 'Identifier' ||
    initializer?.['type'] !== 'CallExpression'
  ) {
    return;
  }

  const descriptor = matchDescriptorForCallee(
    state,
    initializer['callee'] as OxcNode | undefined,
    (candidate) => candidate.translationFunction === 'content'
  );

  if (!descriptor) return;

  const rawNamespace = readValueSources(
    initializer,
    descriptor.namespaceSources
  );

  if (!rawNamespace) return;

  // PropertyDefinition → ClassBody → ClassDeclaration | ClassExpression
  const classNode = state.parentMap.get(
    state.parentMap.get(propertyNode) ?? propertyNode
  );

  if (!classNode || !CLASS_NODE_TYPES.has(classNode['type'] as string)) return;

  const { dictionaryKey, prefixPath } = splitNestedNamespace(
    descriptor,
    rawNamespace
  );
  const keyPrefixValue = readValueSources(
    initializer,
    descriptor.keyPrefixSources
  );
  const decoratorSpans = (
    (classNode['decorators'] as OxcNode[] | undefined) ?? []
  ).map((decorator) => ({
    start: nodeStart(decorator),
    end: nodeEnd(decorator),
  }));
  const scopeStart = Math.min(
    nodeStart(classNode),
    ...decoratorSpans.map((span) => span.start)
  );

  addBinding(state.classFieldBindings, keyNode['name'] as string, {
    dictionaryKey,
    basePath: [
      ...prefixPath,
      ...(keyPrefixValue ? keyPrefixValue.split('.') : []),
    ],
    descriptor,
    moduleSource: getModuleSource(state, descriptor),
    decoratorSpans,
    scopeStart,
    scopeEnd: nodeEnd(classNode),
    // Fields are visible before their declaration (methods, decorators).
    declarationEnd: scopeStart,
  });
};

/**
 * Register bindings created by `const … = caller(…)` declarations, and record
 * dictionary-level (`namespace`) usages for every matched caller call.
 */
const collectBindings = (state: AnalyzerState): void => {
  for (const node of state.nodes) {
    if (node['type'] === 'CallExpression') {
      const descriptor = matchDescriptorForCallee(
        state,
        node['callee'] as OxcNode | undefined,
        (candidate) => candidate.translationFunction !== 'self'
      );

      if (descriptor) {
        const rawNamespace = readValueSources(
          node,
          descriptor.namespaceSources
        );

        if (rawNamespace) {
          const { dictionaryKey } = splitNestedNamespace(
            descriptor,
            rawNamespace
          );

          state.usages.push({
            dictionaryKey,
            fieldPath: [],
            start: nodeStart(node),
            end: nodeEnd(node),
            kind: 'namespace',
            callerName: descriptor.callerName,
            library: descriptor.library,
            moduleSource: getModuleSource(state, descriptor),
          });
        }
      }
      continue;
    }

    if (node['type'] === 'PropertyDefinition') {
      collectClassFieldBinding(state, node);
      continue;
    }

    if (node['type'] !== 'VariableDeclarator') continue;

    const initializer = unwrapAwait(node['init'] as OxcNode | undefined);

    if (
      initializer?.['type'] === 'ArrowFunctionExpression' ||
      initializer?.['type'] === 'FunctionExpression'
    ) {
      collectPrefixingWrapperBinding(state, node, initializer);
      continue;
    }

    if (initializer?.['type'] !== 'CallExpression') continue;

    const descriptor = matchDescriptorForCallee(
      state,
      initializer['callee'] as OxcNode | undefined,
      (candidate) => candidate.translationFunction !== 'self'
    );

    if (!descriptor) continue;

    const rawNamespace = readValueSources(
      initializer,
      descriptor.namespaceSources
    );

    // Root scope: `useTranslations()` — the dictionary comes from each id.
    if (!rawNamespace && !descriptor.allowRootScope) continue;

    const namespaceSplit = rawNamespace
      ? splitNestedNamespace(descriptor, rawNamespace)
      : { dictionaryKey: null, prefixPath: [] };

    const keyPrefixValue = readValueSources(
      initializer,
      descriptor.keyPrefixSources
    );
    const keyPrefix = [
      ...namespaceSplit.prefixPath,
      ...(keyPrefixValue ? keyPrefixValue.split('.') : []),
    ];
    const dictionaryKey = namespaceSplit.dictionaryKey;
    const moduleSource = getModuleSource(state, descriptor);
    const idNode = node['id'] as OxcNode | undefined;

    if (!idNode) continue;

    const scope: BindingScope = {
      ...getEnclosingScope(state, node),
      declarationEnd: nodeEnd(node),
    };

    // const t = useTranslations('ns') / const content = useIntlayer('key')
    if (idNode['type'] === 'Identifier') {
      const variableName = idNode['name'] as string;

      if (descriptor.translationFunction === 'return-value') {
        addBinding(state.translatorBindings, variableName, {
          dictionaryKey,
          keyPrefix,
          descriptor,
          moduleSource,
          ...scope,
        });
      } else if (
        descriptor.translationFunction === 'content' &&
        dictionaryKey
      ) {
        addBinding(state.contentBindings, variableName, {
          dictionaryKey,
          basePath: keyPrefix,
          descriptor,
          moduleSource,
          ...scope,
        });
      }
      continue;
    }

    // const { t } = useTranslation('ns') / const { title } = useIntlayer('key')
    if (idNode['type'] !== 'ObjectPattern') continue;

    if (descriptor.translationFunction === 'content') {
      if (!dictionaryKey) continue;

      collectContentDestructure(
        state,
        idNode,
        dictionaryKey,
        keyPrefix,
        descriptor,
        moduleSource,
        scope
      );
      continue;
    }

    if (descriptor.translationFunction !== 'destructured-t') continue;

    for (const property of (idNode['properties'] as OxcNode[]) ?? []) {
      const propertyType = property['type'] as string;

      if (propertyType !== 'Property' && propertyType !== 'ObjectProperty') {
        continue;
      }

      const keyNode = property['key'] as OxcNode | undefined;
      const valueNode = property['value'] as OxcNode | undefined;
      const fieldName = getPropertyKeyName(keyNode);
      const localName =
        valueNode?.['type'] === 'Identifier'
          ? (valueNode['name'] as string)
          : null;

      // Only the `t` property carries the translation function.
      if (fieldName !== 't' || !localName) continue;

      addBinding(state.translatorBindings, localName, {
        dictionaryKey,
        keyPrefix,
        descriptor,
        moduleSource,
        ...scope,
      });
    }
  }
};

/** The single returned expression of a function body, if any. */
const getReturnedExpression = (functionNode: OxcNode): OxcNode | undefined => {
  const body = functionNode['body'] as OxcNode | undefined;

  if (body?.['type'] !== 'BlockStatement') return body;

  const statements = (body['body'] as OxcNode[] | undefined) ?? [];
  const onlyStatement = statements.length === 1 ? statements[0] : undefined;

  return onlyStatement?.['type'] === 'ReturnStatement'
    ? (onlyStatement['argument'] as OxcNode | undefined)
    : undefined;
};

/**
 * The static prefix of a `` `footer.${id}` `` template whose only
 * substitution is `parameterName`, split into path segments.
 */
const getTemplatePrefixSegments = (
  templateNode: OxcNode | undefined,
  parameterName: string
): string[] | null => {
  if (templateNode?.['type'] !== 'TemplateLiteral') return null;

  const quasis = (templateNode['quasis'] as OxcNode[] | undefined) ?? [];
  const expressions =
    (templateNode['expressions'] as OxcNode[] | undefined) ?? [];
  const readQuasi = (quasi: OxcNode | undefined): string | undefined => {
    const value = quasi?.['value'] as OxcNode | undefined;

    return (value?.['cooked'] as string | undefined) ?? undefined;
  };

  if (
    expressions.length !== 1 ||
    expressions[0]?.['type'] !== 'Identifier' ||
    expressions[0]['name'] !== parameterName ||
    readQuasi(quasis[1]) !== ''
  ) {
    return null;
  }

  const prefix = readQuasi(quasis[0]);

  if (!prefix?.endsWith('.')) return null;

  return prefix.slice(0, -1).split('.');
};

/**
 * Register a local wrapper that prefixes every id before translating it as a
 * translator binding:
 *
 *   const t = (id: string) => i18n._(`footer.${id}`);   t('github')
 *   const tf = (key) => t(`form.${key}`);               tf('name')
 */
const collectPrefixingWrapperBinding = (
  state: AnalyzerState,
  declaratorNode: OxcNode,
  functionNode: OxcNode
): void => {
  const idNode = declaratorNode['id'] as OxcNode | undefined;
  const parameterNode = (functionNode['params'] as OxcNode[] | undefined)?.[0];
  const callNode = getReturnedExpression(functionNode);

  if (
    idNode?.['type'] !== 'Identifier' ||
    parameterNode?.['type'] !== 'Identifier' ||
    callNode?.['type'] !== 'CallExpression'
  ) {
    return;
  }

  const prefixSegments = getTemplatePrefixSegments(
    (callNode['arguments'] as OxcNode[] | undefined)?.[0],
    parameterNode['name'] as string
  );

  if (!prefixSegments) return;

  const scope: BindingScope = {
    ...getEnclosingScope(state, declaratorNode),
    declarationEnd: nodeEnd(declaratorNode),
  };
  const calleeNode = callNode['callee'] as OxcNode | undefined;
  const wrappedBinding =
    calleeNode?.['type'] === 'Identifier'
      ? resolveBinding(
          state.translatorBindings,
          calleeNode['name'] as string,
          nodeStart(callNode)
        )
      : undefined;

  if (wrappedBinding) {
    addBinding(state.translatorBindings, idNode['name'] as string, {
      ...wrappedBinding,
      keyPrefix: [...wrappedBinding.keyPrefix, ...prefixSegments],
      ...scope,
    });
    return;
  }

  const descriptor = matchDescriptorForCallee(
    state,
    calleeNode,
    (candidate) => candidate.translationFunction === 'self'
  );

  if (!descriptor) return;

  addBinding(state.translatorBindings, idNode['name'] as string, {
    // `null` = root scope: the first prefixed segment names the dictionary.
    dictionaryKey: readValueSources(callNode, descriptor.namespaceSources),
    keyPrefix: prefixSegments,
    descriptor,
    moduleSource: getModuleSource(state, descriptor),
    ...scope,
  });
};

/** Methods of a translation function that take a message id first. */
const TRANSLATOR_METHOD_NAMES = new Set(['rich', 'markup', 'raw', 'has']);

/**
 * The translator identifier a call goes through: `t` in `t('id')` and in
 * `t.rich('id')`.
 */
const getTranslatorCalleeIdentifier = (
  calleeNode: OxcNode | undefined
): OxcNode | null => {
  if (calleeNode?.['type'] === 'Identifier') return calleeNode;

  if (calleeNode?.['type'] !== 'MemberExpression' || calleeNode['computed']) {
    return null;
  }

  const objectNode = calleeNode['object'] as OxcNode | undefined;
  const propertyNode = calleeNode['property'] as OxcNode | undefined;

  return objectNode?.['type'] === 'Identifier' &&
    TRANSLATOR_METHOD_NAMES.has(propertyNode?.['name'] as string)
    ? objectNode
    : null;
};

/**
 * ngx-translate template forms, which live in HTML (component templates or
 * inline `template:` strings) and never reach the JS AST:
 * - `{{ 'home.title' | translate }}` pipe
 * - `[translate]="'home.title'"` bound directive
 * - `translate="home.title"` static directive
 * - `<h2 translate>home.title</h2>` directive keyed by the element text
 */
const TRANSLATE_PIPE_PATTERN =
  /(['"])([^'"\r\n{}|]+)\1\s*\|\s*translate\b|\[translate\]\s*=\s*"'([^'"\r\n]+)'"|\stranslate\s*=\s*"([^'"\r\n{}]+)"|<[\w-]+(?:\s[^<>]*)?\stranslate(?=[\s/>])[^<>]*>\s*([^\s<>{}]+)\s*</g;

const collectTranslatePipeUsages = (text: string): MessageUsage[] => {
  if (!text.includes('translate')) return [];

  const usages: MessageUsage[] = [];

  for (const match of text.matchAll(TRANSLATE_PIPE_PATTERN)) {
    const elementTextKey = match[5];
    const split = splitMessageIdAtFirstSegment(
      match[2] ?? match[3] ?? match[4] ?? elementTextKey ?? ''
    );

    if (!split) continue;

    // Element-text form: span the key only, not the whole opening tag.
    const start = elementTextKey
      ? match.index + match[0].lastIndexOf(elementTextKey)
      : match.index;

    usages.push({
      ...split,
      start,
      end: elementTextKey
        ? start + elementTextKey.length
        : match.index + match[0].length,
      kind: 'call',
      callerName: 'translate',
      library: '@ngx-translate/core',
    });
  }

  return usages;
};

/**
 * Record `t('path.to.field')` calls on translator bindings, and self-caller
 * calls (`formatMessage({ id })`, `i18n._('id')`).
 */
const collectCallUsages = (state: AnalyzerState): void => {
  for (const node of state.nodes) {
    if (node['type'] === 'TaggedTemplateExpression') {
      collectTaggedTemplateUsage(state, node);
      continue;
    }

    if (node['type'] !== 'CallExpression') continue;

    const callee = node['callee'] as OxcNode | undefined;

    // Translator binding call: t('path.to.field'), or one of its methods
    // (next-intl `t.rich('path')`, `t.markup`, `t.raw`, `t.has`).
    const translatorNode = getTranslatorCalleeIdentifier(callee);

    if (translatorNode) {
      const binding = resolveBinding(
        state.translatorBindings,
        translatorNode['name'] as string,
        nodeStart(node)
      );

      if (binding) {
        const argumentsList = node['arguments'] as OxcNode[] | undefined;
        const messageId = getStaticStringValue(argumentsList?.[0]);

        if (messageId) {
          const { namespaceOverride, messagePath } =
            splitNamespacePrefixedId(messageId);
          let dictionaryKey = namespaceOverride ?? binding.dictionaryKey;
          let fieldPath = namespaceOverride
            ? messagePath.split('.')
            : [...binding.keyPrefix, ...messagePath.split('.')];

          // Root-scope translator (`useTranslations()`): the first id
          // segment is the dictionary key.
          const isNamespaceFromMessageId = dictionaryKey === null;

          if (isNamespaceFromMessageId) {
            const split = splitMessageIdAtFirstSegment(
              [...binding.keyPrefix, messagePath].join('.')
            );
            dictionaryKey = split?.dictionaryKey ?? null;
            fieldPath = split?.fieldPath ?? [];
          }

          if (dictionaryKey) {
            state.usages.push({
              dictionaryKey,
              fieldPath,
              ...(isNamespaceFromMessageId && {
                isNamespaceFromMessageId: true,
              }),
              start: nodeStart(node),
              end: nodeEnd(node),
              kind: 'call',
              callerName: binding.descriptor.callerName,
              library: binding.descriptor.library,
              moduleSource: binding.moduleSource,
            });
          }
        }
        continue;
      }
    }

    // Self caller: the call itself carries the message id.
    const descriptor = matchDescriptorForCallee(
      state,
      callee,
      (candidate) => candidate.translationFunction === 'self'
    );

    if (!descriptor) continue;

    const messageId = getSelfCallMessageId(node);

    if (!messageId) continue;

    const fixedDictionaryKey = readValueSources(
      node,
      descriptor.namespaceSources
    );
    // No declared namespace (i18next `t('home.title')` without `ns`): the
    // first id segment names the dictionary.
    const resolved =
      resolveMessageId(descriptor, fixedDictionaryKey, messageId) ??
      splitMessageIdAtFirstSegment(messageId);

    if (!resolved) continue;

    state.usages.push({
      ...resolved,
      start: nodeStart(node),
      end: nodeEnd(node),
      kind: 'call',
      callerName: descriptor.callerName,
      library: descriptor.library,
      moduleSource: getModuleSource(state, descriptor),
    });
  }
};

/**
 * Lingui macro tagged template: ``t`Hello ${name}` `` — the catalog id is the
 * template text with `{placeholder}` slots for each expression.
 */
const collectTaggedTemplateUsage = (
  state: AnalyzerState,
  node: OxcNode
): void => {
  const descriptor = matchDescriptorForCallee(
    state,
    node['tag'] as OxcNode | undefined,
    (candidate) => candidate.matchAsTaggedTemplate === true
  );

  if (!descriptor) return;

  const quasiNode = node['quasi'] as OxcNode | undefined;
  const quasis = (quasiNode?.['quasis'] as OxcNode[]) ?? [];
  const expressions = (quasiNode?.['expressions'] as OxcNode[]) ?? [];

  let messageId = '';

  for (let index = 0; index < quasis.length; index++) {
    const valueNode = quasis[index]?.['value'] as OxcNode | undefined;
    messageId +=
      (valueNode?.['cooked'] as string) ?? (valueNode?.['raw'] as string) ?? '';

    if (index < expressions.length) {
      const expression = expressions[index]!;
      const placeholder =
        expression['type'] === 'Identifier'
          ? (expression['name'] as string)
          : String(index);
      messageId += `{${placeholder}}`;
    }
  }

  if (!messageId) return;

  const fixedDictionaryKey = readValueSources(
    node,
    descriptor.namespaceSources
  );
  const resolved = resolveMessageId(descriptor, fixedDictionaryKey, messageId);

  if (!resolved) return;

  state.usages.push({
    ...resolved,
    start: nodeStart(node),
    end: nodeEnd(node),
    kind: 'tagged-template',
    callerName: descriptor.callerName,
    library: descriptor.library,
    moduleSource: getModuleSource(state, descriptor),
  });
};

/** Read a static string JSX attribute from an opening element. */
const getJsxAttributeString = (
  openingElement: OxcNode,
  attributeName: string
): string | null => {
  for (const attribute of (openingElement['attributes'] as OxcNode[]) ?? []) {
    if (attribute['type'] !== 'JSXAttribute') continue;

    const nameNode = attribute['name'] as OxcNode | undefined;

    if ((nameNode?.['name'] as string) !== attributeName) continue;

    const valueNode = attribute['value'] as OxcNode | undefined;

    if (!valueNode) return null;

    // <Trans i18nKey="key" /> or <Trans i18nKey={'key'} />
    const directValue = getStaticStringValue(valueNode);

    if (directValue !== null) return directValue;

    if (valueNode['type'] === 'JSXExpressionContainer') {
      return getStaticStringValue(
        valueNode['expression'] as OxcNode | undefined
      );
    }

    return null;
  }

  return null;
};

/**
 * Record JSX message components: `<FormattedMessage id="home.title" />`,
 * `<Trans i18nKey="richText" />`, `<Trans id="…" />`.
 */
const collectJsxUsages = (state: AnalyzerState): void => {
  // Fallback namespace for JSX components without an explicit one: the single
  // distinct translator namespace declared in the file (react-i18next Trans).
  const translatorNamespaces = new Set(
    [...state.translatorBindings.values()]
      .flat()
      .map((binding) => binding.dictionaryKey)
      .filter(
        (dictionaryKey): dictionaryKey is string => dictionaryKey !== null
      )
  );
  const fallbackNamespace =
    translatorNamespaces.size === 1 ? [...translatorNamespaces][0]! : null;

  for (const node of state.nodes) {
    if (node['type'] !== 'JSXOpeningElement') continue;

    const nameNode = node['name'] as OxcNode | undefined;

    if (nameNode?.['type'] !== 'JSXIdentifier') continue;

    const elementName = nameNode['name'] as string;

    for (const descriptor of getCallersByLocalName(
      state.imports,
      elementName
    )) {
      if (!descriptor.jsxIdAttribute) continue;

      const messageId = getJsxAttributeString(node, descriptor.jsxIdAttribute);

      if (messageId === null) continue;

      const namespaceFromAttribute = descriptor.jsxNamespaceAttribute
        ? getJsxAttributeString(node, descriptor.jsxNamespaceAttribute)
        : null;
      const fixedNamespace = descriptor.namespaceSources.find(
        (source) => source.from === 'fixed'
      );
      const dictionaryKey =
        namespaceFromAttribute ??
        (fixedNamespace?.from === 'fixed' ? fixedNamespace.value : null) ??
        fallbackNamespace;

      let resolved: ResolvedMessageId | null;

      if (dictionaryKey) {
        resolved = {
          dictionaryKey,
          fieldPath: descriptor.flatKey ? [messageId] : messageId.split('.'),
        };
      } else {
        // No namespace anywhere (`<Trans i18nKey="home.title" />` under a
        // root-scope `useTranslation()`): the first id segment names the
        // dictionary, as for root-scope `t()` calls.
        resolved =
          resolveMessageId(descriptor, null, messageId) ??
          splitMessageIdAtFirstSegment(messageId);
      }

      if (!resolved) continue;

      state.usages.push({
        ...resolved,
        start: nodeStart(node),
        end: nodeEnd(node),
        kind: 'jsx',
        callerName: descriptor.callerName,
        library: descriptor.library,
        moduleSource: getModuleSource(state, descriptor),
      });
      break;
    }
  }
};

/** Identifier positions that are declarations, not references. */
const isDeclarationPosition = (
  identifierNode: OxcNode,
  parentMap: Map<OxcNode, OxcNode>
): boolean => {
  const parent = parentMap.get(identifierNode);

  if (!parent) return false;

  const parentType = parent['type'] as string;

  if (parentType === 'VariableDeclarator' && parent['id'] === identifierNode) {
    return true;
  }

  if (
    (parentType === 'Property' || parentType === 'ObjectProperty') &&
    parentMap.get(parent)?.['type'] === 'ObjectPattern'
  ) {
    return true;
  }

  if (parentType === 'ImportSpecifier' || parentType === 'PropertyDefinition') {
    return true;
  }

  if (
    parentType === 'FunctionDeclaration' ||
    parentType === 'FunctionExpression' ||
    parentType === 'ArrowFunctionExpression'
  ) {
    return true;
  }

  // Object-literal keys: { title: … }
  if (
    (parentType === 'Property' || parentType === 'ObjectProperty') &&
    parent['key'] === identifierNode &&
    parentMap.get(parent)?.['type'] === 'ObjectExpression'
  ) {
    return true;
  }

  return false;
};

/** Identifier used as the (non-computed) property name of a member access. */
const isPropertyNamePosition = (
  identifierNode: OxcNode,
  parentMap: Map<OxcNode, OxcNode>
): boolean => {
  const parent = parentMap.get(identifierNode);

  if (!parent) return false;

  const parentType = parent['type'] as string;

  return (
    (parentType === 'MemberExpression' &&
      parent['property'] === identifierNode &&
      parent['computed'] !== true) ||
    (parentType === 'JSXMemberExpression' &&
      parent['property'] === identifierNode)
  );
};

/** Track both possible paths of `const section = flag ? first : second`. */
const collectConditionalAlias = (
  state: AnalyzerState,
  expression: OxcNode,
  binding: ContentBinding,
  fieldPath: string[]
): void => {
  let branch = expression;
  let parent = state.parentMap.get(branch);

  while (parent?.['type'] === 'ConditionalExpression') {
    if (parent['test'] === branch) return;
    branch = parent;
    parent = state.parentMap.get(branch);
  }

  if (
    branch === expression ||
    parent?.['type'] !== 'VariableDeclarator' ||
    parent['init'] !== branch ||
    state.parentMap.get(parent)?.['kind'] !== 'const'
  ) {
    return;
  }

  const identifier = parent['id'] as OxcNode;
  if (identifier['type'] !== 'Identifier') return;

  const variableName = identifier['name'] as string;
  const declarationEnd = nodeEnd(parent);
  const alreadyBound = state.contentBindings
    .get(variableName)
    ?.some(
      (candidate) =>
        candidate.declarationEnd === declarationEnd &&
        candidate.dictionaryKey === binding.dictionaryKey &&
        candidate.basePath.length === fieldPath.length &&
        candidate.basePath.every(
          (segment, index) => segment === fieldPath[index]
        )
    );
  if (alreadyBound) return;

  addBinding(state.contentBindings, variableName, {
    ...binding,
    basePath: fieldPath,
    ...getEnclosingScope(state, parent),
    declarationEnd,
  });
};

/** Wrappers leaving the value they hold unchanged. */
const TRANSPARENT_EXPRESSION_TYPES = new Set([
  'ChainExpression',
  'ParenthesizedExpression',
  'TSAsExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
]);

/** Whether an identifier under `parentType` names a type, not a value. */
const isTypePosition = (parentType: string | undefined): boolean =>
  parentType !== undefined &&
  parentType.startsWith('TS') &&
  !TRANSPARENT_EXPRESSION_TYPES.has(parentType);

/**
 * The outermost transparent wrapper of `node` when a property is read from it
 * (`(content as Section).title`, `content!.title`), else `node` itself.
 */
const unwrapReadWrappers = (
  node: OxcNode,
  { parentMap }: AstIndex
): OxcNode => {
  let wrapper = node;
  let parent = parentMap.get(wrapper);

  while (parent && TRANSPARENT_EXPRESSION_TYPES.has(parent['type'] as string)) {
    wrapper = parent;
    parent = parentMap.get(wrapper);
  }

  return parent?.['type'] === 'MemberExpression' && parent['object'] === wrapper
    ? wrapper
    : node;
};

/**
 * Record the member chain read from a content binding, climbing from
 * `rootNode` (`content`, or `this.content` for class fields):
 * `content.section.title`, `content().title`, `content['title']`.
 */
const pushMemberChainUsage = (
  state: AnalyzerState,
  binding: ContentBinding,
  rootNode: OxcNode,
  anchorNode: OxcNode
): void => {
  const { parentMap } = state;
  const fieldPath = [...binding.basePath];
  const fieldSpans: { start: number; end: number }[] = fieldPath.map(() => ({
    start: nodeStart(anchorNode),
    end: nodeEnd(anchorNode),
  }));

  let currentNode: OxcNode = rootNode;
  let dynamicAccess: MessageUsage['dynamicAccess'];

  while (true) {
    const readNode = unwrapReadWrappers(currentNode, state);
    const parent = parentMap.get(readNode);

    if (!parent) break;

    const parentType = parent['type'] as string;
    const isMemberAccess =
      (parentType === 'MemberExpression' &&
        parent['object'] === readNode &&
        parent['computed'] !== true) ||
      (parentType === 'JSXMemberExpression' && parent['object'] === readNode);

    if (isMemberAccess) {
      const propertyNode = parent['property'] as OxcNode;
      const propertyName = propertyNode['name'] as string;

      if (!ACCESSOR_PROPERTY_NAMES.has(propertyName)) {
        fieldPath.push(propertyName);
        fieldSpans.push({
          start: nodeStart(propertyNode),
          end: nodeEnd(propertyNode),
        });
      }
      currentNode = parent;
      continue;
    }

    // Computed string access: content['title']
    if (
      parentType === 'MemberExpression' &&
      parent['object'] === readNode &&
      parent['computed'] === true
    ) {
      const propertyValue = getStaticStringValue(
        parent['property'] as OxcNode | undefined
      );

      // Runtime key: content.errors[error.code] may read any field below.
      if (propertyValue === null) {
        dynamicAccess = { start: nodeStart(parent), end: nodeEnd(parent) };
        break;
      }

      fieldPath.push(propertyValue);
      fieldSpans.push({
        start: nodeStart(parent['property'] as OxcNode),
        end: nodeEnd(parent['property'] as OxcNode),
      });
      currentNode = parent;
      continue;
    }

    // Call of an accessor / chain terminator: content.title.use(), or a
    // signal read: content().title
    if (parentType === 'CallExpression' && parent['callee'] === readNode) {
      currentNode = parent;
      continue;
    }

    break;
  }

  collectConditionalAlias(state, currentNode, binding, fieldPath);

  state.usages.push({
    dictionaryKey: binding.dictionaryKey,
    fieldPath,
    fieldSpans,
    start: nodeStart(anchorNode),
    end: nodeEnd(currentNode),
    kind: 'member',
    callerName: binding.descriptor.callerName,
    library: binding.descriptor.library,
    moduleSource: binding.moduleSource,
    // No explicit property segment: the usage only names the variable.
    isBareReference: fieldPath.length === binding.basePath.length,
    ...(dynamicAccess && { dynamicAccess }),
  });
};

/**
 * The class field a bare identifier reads at `offset`: only inside the class
 * decorators, where Angular template expressions name fields without `this`.
 */
const resolveDecoratorFieldBinding = (
  state: AnalyzerState,
  variableName: string,
  offset: number
): ClassFieldBinding | undefined => {
  const candidates = state.classFieldBindings
    .get(variableName)
    ?.filter((binding) =>
      binding.decoratorSpans.some(
        (span) => offset >= span.start && offset < span.end
      )
    );

  if (!candidates?.length) return undefined;

  return resolveBinding(
    new Map([[variableName, candidates]]),
    variableName,
    offset
  );
};

/**
 * Whether a JSX identifier names a lowercase (intrinsic) element such as
 * `<footer>` / `</footer>` — an HTML tag, never a reference to a variable.
 */
const isIntrinsicJsxTagName = (
  node: OxcNode,
  parentType: string | undefined
): boolean =>
  node['type'] === 'JSXIdentifier' &&
  (parentType === 'JSXOpeningElement' || parentType === 'JSXClosingElement') &&
  /^[a-z]/.test(node['name'] as string);

/**
 * Record member-access / bare-reference usages of content bindings:
 * `content.section.title`, `{title}` (destructured field reference),
 * Svelte's `$content.title`, Vue's `content.value.title`, and class fields:
 * `this.content().title`.
 */
const collectMemberUsages = (state: AnalyzerState): void => {
  const { parentMap } = state;

  if (state.contentBindings.size === 0 && state.classFieldBindings.size === 0) {
    return;
  }

  for (const node of state.nodes) {
    const nodeType = node['type'] as string;

    // Class field read: this.content
    if (
      nodeType === 'MemberExpression' &&
      node['computed'] !== true &&
      (node['object'] as OxcNode | undefined)?.['type'] === 'ThisExpression'
    ) {
      const propertyNode = node['property'] as OxcNode;
      const binding = resolveBinding(
        state.classFieldBindings,
        propertyNode['name'] as string,
        nodeStart(node)
      );

      if (!binding) continue;

      pushMemberChainUsage(state, binding, node, propertyNode);
      continue;
    }

    if (nodeType !== 'Identifier' && nodeType !== 'JSXIdentifier') continue;

    const rawName = node['name'] as string;
    // Svelte store sugar: `$content` reads the `content` store.
    const variableName = rawName.startsWith('$') ? rawName.slice(1) : rawName;
    const binding =
      resolveBinding(state.contentBindings, variableName, nodeStart(node)) ??
      resolveDecoratorFieldBinding(state, rawName, nodeStart(node));

    if (!binding) continue;

    // Skip identifiers in non-value positions: TypeScript type annotations
    // (`useIntlayer<{ greet: string }>`) and JSX attribute names.
    const parentType = parentMap.get(node)?.['type'] as string | undefined;

    if (parentType === 'JSXAttribute' || isTypePosition(parentType)) continue;

    if (isIntrinsicJsxTagName(node, parentType)) continue;

    if (isDeclarationPosition(node, parentMap)) continue;

    if (isPropertyNamePosition(node, parentMap)) continue;

    pushMemberChainUsage(state, binding, node, node);

    // A conditional alias can have several paths for the same declaration.
    for (const candidate of state.contentBindings.get(variableName) ?? []) {
      if (
        candidate !== binding &&
        candidate.declarationEnd === binding.declarationEnd
      ) {
        pushMemberChainUsage(state, candidate, node, node);
      }
    }
  }
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * A source variable bound to a dictionary by a caller declaration:
 * dictionary content (or a field subtree of it) for `content` callers, or a
 * translation function for `return-value` / `destructured-t` callers.
 */
export type CallerVariableBinding = {
  /** Local variable name. */
  variableName: string;
  /** The dictionary the variable reads from. */
  dictionaryKey: string;
  /**
   * Field path from the dictionary root the variable points at (content
   * bindings), or the key prefix applied to every call (translator bindings).
   */
  basePath: string[];
  /** Whether the variable holds content or a translation function. */
  bindingKind: 'content' | 'translator';
  /** The caller that created the binding. */
  callerName: string;
  library: string;
};

/** Everything the editor features read from a source file. */
type SourceAnalysis = {
  usages: MessageUsage[];
  callerBindings: CallerVariableBinding[];
  namespaceReferences: NamespaceReference[];
  /** Bindings by variable name, for lookups at an offset. */
  contentBindings: Map<string, ContentBinding[]>;
  classFieldBindings: Map<string, ClassFieldBinding[]>;
};

/** The dictionary variables of an analysed file. */
const toCallerBindings = ({
  contentBindings,
  classFieldBindings,
  translatorBindings,
}: AnalyzerState): CallerVariableBinding[] => [
  ...[...contentBindings, ...classFieldBindings].flatMap(
    ([variableName, bindings]) =>
      bindings.map((binding): CallerVariableBinding => ({
        variableName,
        dictionaryKey: binding.dictionaryKey,
        basePath: binding.basePath,
        bindingKind: 'content',
        callerName: binding.descriptor.callerName,
        library: binding.descriptor.library,
      }))
  ),
  ...[...translatorBindings].flatMap(([variableName, bindings]) =>
    bindings.flatMap(
      ({ dictionaryKey, keyPrefix, descriptor }): CallerVariableBinding[] =>
        // Root-scope translators have no bound dictionary to expose.
        dictionaryKey === null
          ? []
          : [
              {
                variableName,
                dictionaryKey,
                basePath: keyPrefix,
                bindingKind: 'translator',
                callerName: descriptor.callerName,
                library: descriptor.library,
              },
            ]
    )
  ),
];

/** Analyses kept in memory: the files naming the dictionaries looked up. */
const ANALYSIS_CACHE_SIZE = 300;

/**
 * Parse and analyse a source text once. Every public entry point below reads
 * from it: a request, the diagnostics and a project scan then share the work.
 */
const analyzeSource = memoizeByText((text): SourceAnalysis => {
  const pipeUsages = collectTranslatePipeUsages(text);
  const program: OxcNode = (mayUseCallers(text) && parseText(text)) || {};
  const state: AnalyzerState = {
    usages: [],
    translatorBindings: new Map(),
    contentBindings: new Map(),
    classFieldBindings: new Map(),
    imports: collectFileImports(program),
    program,
    ...indexAst(program),
  };

  collectBindings(state);
  // Read now: tracing the member reads adds conditional aliases to the bindings
  const callerBindings = toCallerBindings(state);

  collectCallUsages(state);
  collectJsxUsages(state);
  collectMemberUsages(state);

  return {
    usages: [...state.usages, ...pipeUsages].sort(
      (first, second) => first.start - second.start
    ),
    callerBindings,
    namespaceReferences: collectNamespaceReferencesInNodes(
      state.nodes,
      state.imports
    ),
    contentBindings: state.contentBindings,
    classFieldBindings: state.classFieldBindings,
  };
}, ANALYSIS_CACHE_SIZE);

/**
 * Analyse a source file and return every resolvable translation usage:
 * base-intlayer content access and all compat-library forms (translation
 * functions, self calls, JSX message components, tagged templates).
 *
 * Pure and self-contained (oxc parse only) — shared by the LSP handlers and
 * the VS Code extension providers/decorations.
 *
 * @param text - Full source text (a script: TS/TSX or an extracted SFC block).
 * @returns Usages ordered by start offset.
 */
export const collectMessageUsages = (text: string): MessageUsage[] => [
  ...analyzeSource(text).usages,
];

/**
 * Collect every variable bound to a dictionary in the file. Used by consumers
 * that scan non-script regions (Vue/Angular templates) for references to
 * those variables, or that need to know which dictionaries a file consumes.
 *
 * @param text - Full source text (a script: TS/TSX or an extracted SFC block).
 */
export const collectCallerBindings = (
  text: string
): CallerVariableBinding[] => [...analyzeSource(text).callerBindings];

/**
 * Collect every call site with an addressable namespace argument (positional
 * or options property) resolving to a static string. Powers the
 * unknown-dictionary diagnostics and `findKeyAtOffset`.
 *
 * Self callers (`formatMessage`, lingui `t`/`_`) don't declare a namespace at
 * the call site and are excluded.
 *
 * @param text - Full source text.
 */
export const collectNamespaceReferences = (
  text: string
): NamespaceReference[] => [...analyzeSource(text).namespaceReferences];

/**
 * The content a variable holds at `offset`: which dictionary, and the path of
 * fields already read from it.
 *
 * @param text - Full source text.
 * @param variableName - Local variable, or class field with `isClassField`.
 * @param offset - Where the variable is read.
 * @param isClassField - Look for `this.variableName`.
 */
export const findContentBindingAtOffset = (
  text: string,
  variableName: string,
  offset: number,
  isClassField = false
): Pick<ContentBinding, 'dictionaryKey' | 'basePath'> | null => {
  const { contentBindings, classFieldBindings } = analyzeSource(text);
  const bindings: Map<string, ContentBinding[]> = isClassField
    ? classFieldBindings
    : contentBindings;

  return resolveBinding(bindings, variableName, offset) ?? null;
};

/**
 * Find the most specific translation usage at `offset`.
 *
 * For member chains the field path is trimmed to the segment under the
 * cursor: hovering `section` in `content.section.title` yields
 * `['section']`, not the full chain.
 *
 * Dictionary-level `namespace` usages are only returned when no field-level
 * usage matches the offset.
 *
 * @param text - Full source text.
 * @param offset - Cursor offset in `text`.
 */
export const findMessageUsageAtOffset = (
  text: string,
  offset: number
): MessageUsage | null => {
  const { usages } = analyzeSource(text);

  let bestMatch: MessageUsage | null = null;

  for (const usage of usages) {
    if (offset < usage.start || offset > usage.end) continue;

    const isBetter =
      !bestMatch ||
      // Prefer field-level usages over dictionary-level ones…
      (bestMatch.kind === 'namespace' && usage.kind !== 'namespace') ||
      // …then the smallest span containing the offset.
      (usage.end - usage.start < bestMatch.end - bestMatch.start &&
        !(bestMatch.kind !== 'namespace' && usage.kind === 'namespace'));

    if (isBetter) bestMatch = usage;
  }

  if (!bestMatch) return null;

  // Trim member chains to the segment under the cursor.
  if (bestMatch.kind === 'member' && bestMatch.fieldSpans) {
    let lastIncludedIndex = -1;

    for (let index = 0; index < bestMatch.fieldSpans.length; index++) {
      if (offset >= bestMatch.fieldSpans[index]!.start) {
        lastIncludedIndex = index;
      }
    }

    return {
      ...bestMatch,
      fieldPath: bestMatch.fieldPath.slice(0, lastIncludedIndex + 1),
      fieldSpans: bestMatch.fieldSpans.slice(0, lastIncludedIndex + 1),
    };
  }

  return bestMatch;
};
