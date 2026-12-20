import * as recast from 'recast';
import {
  decodeHTMLEntities,
  transformHTMLTexts,
} from '../utils/decodeHTMLEntities';

/**
 * Loading a dictionary decodes the entities of its `html()` nodes. Gives back
 * the spelling of the source file (`&nbsp;`) to the texts that still match it,
 * so that writing a declaration only changes what was edited.
 */
export const restoreHTMLEntities = <Content>(
  content: Content,
  sourceAST: recast.types.ASTNode
): Content => {
  const sourceTexts = new Map<string, string>();

  const addSourceText = (text: unknown) => {
    if (typeof text !== 'string') return;

    const decodedText = decodeHTMLEntities(text);

    if (decodedText !== text) sourceTexts.set(decodedText, text);
  };

  recast.visit(sourceAST, {
    visitLiteral(path) {
      addSourceText(path.node.value);

      return false;
    },
    visitTemplateElement(path) {
      addSourceText(path.node.value.cooked);

      return false;
    },
  });

  if (sourceTexts.size === 0) return content;

  return transformHTMLTexts(content, (text) => sourceTexts.get(text) ?? text);
};
