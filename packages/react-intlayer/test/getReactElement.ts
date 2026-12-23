import { isValidElement, type ReactElement } from 'react';

/**
 * Reads a content node as the React element it is at runtime. Without the
 * editor, a node is typed as its value alone: its element fields are hidden.
 */
export const getReactElement = (
  node: unknown
): ReactElement<Record<string, unknown>> => {
  if (!isValidElement<Record<string, unknown>>(node)) {
    throw new Error('The node is not a React element');
  }

  return node;
};
