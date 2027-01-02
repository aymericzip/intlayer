import { getDocument, runInDocument } from './document';
import type { ParserResult, ParseState, Rule, RuleOutput } from './types';

/** Renders nodes, and counts the blocks that render something. */
export type NodeRenderer = (
  nodes: ParserResult[],
  state: ParseState,
  counter?: { blockCount: number }
) => unknown[];

/** Creates the renderer of a list of rules, each one rendering its nodes. */
export const rendererFor = (rules: Rule<any>[]): NodeRenderer => {
  const renderers = new Map(
    rules.map(({ _type, _render }) => [_type, _render])
  );

  const renderNode = (node: ParserResult, state: ParseState): unknown => {
    const document = getDocument();
    const { renderRule } = document.options;
    const render = renderers.get(node.type);

    if (!renderRule) return render?.(node, output, state);

    // The hook may keep these functions and call them once the document is
    // rendered, from a component for instance
    return renderRule(
      () => runInDocument(document, () => render?.(node, output, state)),
      node,
      (nodes, childState) =>
        runInDocument(document, () => output(nodes, childState)),
      state
    );
  };

  const renderNodes: NodeRenderer = (nodes, state, counter) => {
    const previousKey = state.key;
    const outputs: unknown[] = [];
    let isLastString = false;

    for (const node of nodes) {
      state.key = outputs.length;

      const nodeOutput = output(node, state);
      const isString = typeof nodeOutput === 'string';

      if (counter && nodeOutput !== null && (!isString || nodeOutput.trim())) {
        counter.blockCount++;
      }

      if (isString && isLastString) {
        outputs[outputs.length - 1] += nodeOutput;
      } else if (nodeOutput !== null) {
        outputs.push(nodeOutput);
      }

      isLastString = isString;
    }

    state.key = previousKey;

    return outputs;
  };

  const output: RuleOutput = (nodes, state) =>
    Array.isArray(nodes) ? renderNodes(nodes, state) : renderNode(nodes, state);

  return renderNodes;
};
