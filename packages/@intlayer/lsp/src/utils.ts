// Pure AST utilities re-exported as a stable sub-path so consumers (e.g. the
// VS Code extension host) can import individual helpers without importing the
// LSP server entry point (which starts a connection and calls listen()).

export {
  ALL_CALLERS,
  BASE_CALLERS,
  CALLERS_BY_NAME,
  type CallerDescriptor,
  type CallerResultShape,
  type CallerValueSource,
  COMPAT_CALLERS,
  getPositionalKeyCallerNames,
  isCallerActive,
} from './callers';
export {
  buildCallerWithKeyPattern,
  buildKeyUsagePatterns,
  getCallerNamesAlternation,
} from './callers/patterns';
export {
  buildCompilerTextPattern,
  type CompilerDictionary,
  type CompilerTextField,
  type CompilerTextMatch,
  collectCompilerTextFields,
  findCompilerTextAtOffset,
  findCompilerTextMatches,
  findCompilerTextSpans,
  resolveComponentFilePath,
  toComponentFilePath,
} from './compilerTextUsage';
export {
  collectNestedNodeDictionaryKeys,
  formatContentPreview,
  getValueFromPath,
  isReactElementLike,
  type NestedDictionaryResolver,
  pickPreviewContent,
  resolveIntlayerNode,
  stripAccessorSuffix,
} from './contentPreview';
export {
  collectNestedDictionaryKeys,
  collectSourceDictionaryKeys,
  type DictionaryKeyOccurrence,
  findDictionaryKeyDeclaration,
  findDictionaryKeyOccurrenceAtOffset,
} from './dictionaryKeyOccurrences';
export {
  ANGULAR_INLINE_TEMPLATE_PATTERN,
  extractScriptContent,
  findTemplateBlock,
} from './extractScript';
export {
  ALL_FIELDS_USED,
  analyzeCompilerTextFieldUsages,
  analyzeFileFieldUsages,
  collectContentFieldSpans,
  type ContentFieldSpan,
  type FileFieldUsage,
  findDynamicAccessParent,
  findUnreadContentFields,
  type TextSpan,
  UNTRACKED_FIELDS,
  type UnreadFieldReason,
} from './fieldUsage';
export { findFieldDeclaration, type OffsetSpan } from './findFieldDeclaration';
export {
  escapeRegularExpression,
  findFieldRangesInFile,
  offsetToRange,
} from './findFieldInFile';
export { findKeyAtOffset } from './findKeyAtOffset';
export {
  collectJsonContentFields,
  findContentFieldAtOffset,
  findKeyInContentFile,
  type JsonContentField,
} from './findKeyInContentFile';
export { findTCallAtOffset } from './findTCallAtOffset';
export { findUsageFieldAtOffset } from './findUsageFieldAtOffset';
export {
  buildParentMap,
  getFirstStringArg,
  getObjectPropertyNode,
  getObjectPropertyString,
  getPropertyKeyName,
  getStaticStringValue,
  getStringArgAt,
  isParsableExpression,
  isStringLiteralNode,
  nodeContainsOffset,
  nodeEnd,
  nodeStart,
  type OxcNode,
  parseText,
  walkAst,
} from './oxcUtils';
export {
  DICTIONARIES_NOT_BUILT_NOTIFICATION,
  type DictionariesNotBuiltParams,
  type IntlayerClientFeatures,
  type IntlayerInitializationOptions,
} from './protocol';
export {
  type DictionaryKeyLister,
  type DictionaryLoader,
  type DictionaryTarget,
  findContentPath,
  getFallbackNamespacePath,
  getFallbackNamespaceUsages,
  getUsageTargetCandidates,
  isFallbackNamespaceLibrary,
  mayReadFallbackNamespaces,
  type ResolvedDictionaryTarget,
  resolveDictionaryTarget,
  resolveDictionaryTargets,
  type UsageTarget,
} from './resolveDictionaryTarget';
export {
  type CallerVariableBinding,
  collectCallerBindings,
  collectMessageUsages,
  collectNamespaceReferences,
  findMessageUsageAtOffset,
  type MessageUsage,
  type MessageUsageKind,
  matchCallNamespace,
  type NamespaceReference,
} from './usageAnalyzer';
export { parseBuiltDictionaries } from './parseBuiltDictionaries';
export { getInstalledIntlayerVersion } from './getInstalledIntlayerVersion';
