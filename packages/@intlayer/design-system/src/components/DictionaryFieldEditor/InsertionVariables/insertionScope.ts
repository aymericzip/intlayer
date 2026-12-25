import { getNodeType } from '@intlayer/core/dictionaryManipulator';
import { getInsertionValues } from '@intlayer/core/transpiler';
import type { ContentNode } from '@intlayer/types/dictionary';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';
import { getTypedContent } from '../ContentGrid/flattenContentRows';

/** Nodes with several texts, which do not all need every variable. */
const BRANCHING_NODE_TYPES: NodeType[] = [
  NodeTypes.ENUMERATION,
  NodeTypes.PLURAL,
  NodeTypes.CONDITION,
  NodeTypes.GENDER,
  NodeTypes.SELECT,
  NodeTypes.OBJECT,
  NodeTypes.ARRAY,
];

export type InsertionScope = {
  /** Variables used by at least one text of the field. */
  variables: string[];
  /**
   * True when every text should use every variable. False with plurals or
   * conditions, where `one: "One item"` rightly leaves `{{count}}` out.
   */
  isEveryVariableRequired: boolean;
};

/** Collects the `{{variables}}` of the insertion nodes found in a field. */
export const getInsertionScope = (section: ContentNode): InsertionScope => {
  const variables = new Set<string>();
  let hasBranches = false;

  const visit = (node: ContentNode, isInsideInsertion: boolean): void => {
    if (typeof node === 'string') {
      if (!isInsideInsertion) return;
      for (const variable of getInsertionValues(node)) variables.add(variable);
      return;
    }
    if (node === null || typeof node !== 'object') return;

    const nodeType = getNodeType(node);
    if (BRANCHING_NODE_TYPES.includes(nodeType)) hasBranches = true;

    const isInsertion = isInsideInsertion || nodeType === NodeTypes.INSERTION;
    const typedContent = getTypedContent(node) ?? node;

    if (typeof typedContent === 'string') {
      visit(typedContent, isInsertion);
      return;
    }

    // The content of a wrapper is a node of its own: `insert(t({ … }))`
    if (
      nodeType === NodeTypes.INSERTION ||
      nodeType === NodeTypes.MARKDOWN ||
      nodeType === NodeTypes.HTML
    ) {
      visit(typedContent, isInsertion);
      return;
    }

    for (const child of Object.values(typedContent ?? {})) {
      visit(child as ContentNode, isInsertion);
    }
  };

  visit(section, false);

  return {
    variables: [...variables],
    isEveryVariableRequired: !hasBranches,
  };
};

/**
 * Variables a text lost. An empty text loses nothing: it is reported as
 * missing already.
 */
export const getMissingVariables = (
  text: string,
  expectedVariables: string[]
): string[] => {
  if (text.trim() === '') return [];

  const usedVariables = getInsertionValues(text);

  return expectedVariables.filter(
    (variable) => !usedVariables.includes(variable)
  );
};
