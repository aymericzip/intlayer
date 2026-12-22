/**
 * Text-extraction heuristics — which raw strings in a source file are
 * user-facing copy that belongs in a dictionary.
 *
 * Kept in `@intlayer/config` (rather than in a compiler package) because both
 * sides of the extraction story need them without pulling in Babel:
 * - `@intlayer/babel` / `@intlayer/vue-compiler` / `@intlayer/svelte-compiler`
 *   use them to decide what `intlayer extract` rewrites.
 * - `eslint-plugin-intlayer` uses the very same predicate for `no-raw-text`, so
 *   what the linter reports is exactly what the extractor would take.
 */
export {
  applySourceEdits,
  type ComponentExtraction,
  type ContentAccess,
  type FoundText,
  collectVariableNames,
  createComponentExtraction,
  createContentReader,
  type ExistingContentCall,
  findExistingContentCall,
  getReadFieldNames,
  isImported,
  type SourceEdit,
  type TextPart,
  type SourceSpan,
  type TextResolution,
} from './componentExtraction';
export { ATTRIBUTES_TO_EXTRACT } from './constants';
export {
  getDestructuredLocalName,
  getDestructuredLocalNames,
  getDestructuringInsertion,
} from './destructuredFields';
export {
  collapseHtmlWhitespace,
  trimHtmlWhitespaceSpan,
} from './htmlWhitespace';
export {
  type ExtractionIgnoreDirectives,
  getExtractionIgnoreDirectives,
  IGNORE_FILE_DIRECTIVE,
  IGNORE_LINE_DIRECTIVE,
  IGNORE_NEXT_LINE_DIRECTIVE,
} from './ignoreDirectives';
export {
  createInsertionVariableNamer,
  getExpressionVariableName,
} from './insertionVariables';
export { isCssClassList } from './isCssClassList';
export { isTechnicalString, TECHNICAL_KEYS } from './isTechnicalString';
export {
  getCalleeName,
  getChild,
  getChildren,
  getField,
  getIdentifierName,
  getStringValue,
  isScriptNode,
  type ScriptAncestors,
  type ScriptNode,
  walkScript,
} from './scriptAst';
export {
  isTranslatableAttribute,
  type TranslatableAttributeOptions,
} from './isTranslatableAttribute';
export { shouldExtract } from './shouldExtract';
export {
  findIntlayerNodeStringUsage,
  findRedundantIntlayerNodeValue,
  getIntlayerNodeBindingNames,
  getIntlayerNodeGetterNames,
  INTLAYER_JSX_NODE_PACKAGES,
  INTLAYER_NODE_GETTERS,
  INTLAYER_NODE_PACKAGES,
  type IntlayerNodeAstNode,
  type IntlayerNodeBindingNames,
  type IntlayerNodeRedundantValue,
  type IntlayerNodeStringContext,
  type IntlayerNodeStringUsage,
  isIntlayerJsxNodePackage,
  isIntlayerNodePackage,
} from './intlayerNodeStringUsage';
