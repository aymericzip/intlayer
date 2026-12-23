import {
  type FileImports,
  getCalleeName,
  getCallersOfCallee,
  splitNestedNamespace,
} from './callerMatching';
import type { CallerValueSource } from './callers';
import {
  getObjectPropertyNode,
  getStaticStringValue,
  nodeEnd,
  nodeStart,
  type OxcNode,
} from './oxcUtils';

/**
 * A call site declaring which dictionary a caller reads
 * (`useIntlayer("home")`, `useI18n({ namespace: 'home' })`), with the spans
 * needed to anchor diagnostics and cursor checks.
 */
export type NamespaceReference = {
  dictionaryKey: string;
  callerName: string;
  library: string;
  /** Span of the whole call expression. */
  callStart: number;
  callEnd: number;
  /** Span of the matched callee name (identifier or method property). */
  calleeStart: number;
  calleeEnd: number;
  /** Span of the namespace argument (string literal or option value). */
  namespaceStart: number;
  namespaceEnd: number;
};

/**
 * The AST node holding the namespace string for a given value source, when
 * that source is addressable in the call (positional argument or options
 * property).
 */
const getNamespaceArgumentNode = (
  callNode: OxcNode,
  source: CallerValueSource
): OxcNode | null => {
  const argumentsList = callNode['arguments'] as OxcNode[] | undefined;

  if (source.from === 'argument') {
    return argumentsList?.[source.index] ?? null;
  }

  if (source.from === 'option') {
    const property = getObjectPropertyNode(
      argumentsList?.[source.argumentIndex],
      source.property
    );

    return (property?.['value'] as OxcNode | undefined) ?? null;
  }

  return null;
};

/**
 * Every call site of an indexed AST with an addressable namespace argument
 * (positional or options property) resolving to a static string.
 *
 * Self callers (`formatMessage`, lingui `t`/`_`) don't declare a namespace at
 * the call site and are excluded.
 */
export const collectNamespaceReferencesInNodes = (
  nodes: OxcNode[],
  imports: FileImports
): NamespaceReference[] =>
  nodes.flatMap((node) => {
    if (node['type'] !== 'CallExpression') return [];

    const calleeNode = node['callee'] as OxcNode | undefined;
    const callee = getCalleeName(calleeNode);

    if (!calleeNode || !callee) return [];

    const calleeNameNode = callee.isMethod
      ? (calleeNode['property'] as OxcNode)
      : calleeNode;

    for (const descriptor of getCallersOfCallee(imports, callee)) {
      if (descriptor.translationFunction === 'self') continue;

      for (const source of descriptor.namespaceSources) {
        const namespaceNode = getNamespaceArgumentNode(node, source);
        const namespaceValue = getStaticStringValue(namespaceNode ?? undefined);

        if (!namespaceNode || namespaceValue === null) continue;

        const reference: NamespaceReference = {
          dictionaryKey: splitNestedNamespace(descriptor, namespaceValue)
            .dictionaryKey,
          callerName: descriptor.callerName,
          library: descriptor.library,
          callStart: nodeStart(node),
          callEnd: nodeEnd(node),
          calleeStart: nodeStart(calleeNameNode),
          calleeEnd: nodeEnd(calleeNameNode),
          namespaceStart: nodeStart(namespaceNode),
          namespaceEnd: nodeEnd(namespaceNode),
        };

        return [reference];
      }
    }

    return [];
  });
