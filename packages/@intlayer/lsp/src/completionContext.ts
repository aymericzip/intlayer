import { getCallerNamesAlternation } from './callers/patterns';
import {
  ACCESSOR_PROPERTY_NAMES,
  findContentBindingAtOffset,
} from './usageAnalyzer';

/** What to complete at the cursor. */
export type CompletionContext =
  /** A dictionary key: `useIntlayer('|')`. */
  | { kind: 'key' }
  /** A field below `fieldPath`: `content.section.|`, `const { | } = …`. */
  | { kind: 'field'; dictionaryKey: string; fieldPath: string[] };

/** Cursor inside the first string argument of a caller. */
const KEY_ARGUMENT_PATTERN = new RegExp(
  `\\b(?:${getCallerNamesAlternation()})\\b(?:<[^<>]*>)?\\s*\\(\\s*['"\`][^'"\`\\n]*$`
);

/**
 * Member chain before the cursor (`content.section.`, `content?.section?.`,
 * `this.content().`), and the start of the next property if already typed.
 */
const MEMBER_CHAIN_PATTERN =
  /\b(\w+(?:\(\))?(?:[?!]?\.\w+(?:\(\))?)*)[?!]?\.(\w*)$/;

/** Cursor inside a destructuring pattern still open. */
const OPEN_DESTRUCTURING_PATTERN = /(?:const|let|var)\s*\{[^}]*$/;

/** The rest of a destructuring pattern, and the call it reads. */
const DESTRUCTURED_CALL_PATTERN = new RegExp(
  `^[^}]*\\}\\s*=\\s*(?:await\\s+)?(?:${getCallerNamesAlternation()})(?:<[^<>]*>)?\\s*\\(\\s*['"\`]([^'"\`\\n]+)['"\`]`
);

/** Stands for the property not typed yet, so `content.` parses. */
const MISSING_PROPERTY_NAME = 'missingProperty';

/** The field path a member chain points at, `offset` just after its last dot. */
const getMemberChainContext = (
  memberChain: string,
  scriptContent: string,
  offset: number
): CompletionContext | null => {
  const segments = memberChain.replace(/\(\)|[?!]/g, '').split('.');
  const isClassField = segments[0] === 'this';
  const [variableName, ...properties] = isClassField
    ? segments.slice(1)
    : segments;

  if (!variableName) return null;

  // In a template (blanked in the script), only the top-level bindings are
  // visible, all of them declared.
  const isInScript = scriptContent[offset - 1] === '.';
  const binding = isInScript
    ? findContentBindingAtOffset(
        scriptContent.slice(0, offset) +
          MISSING_PROPERTY_NAME +
          scriptContent.slice(offset),
        variableName,
        offset - 1,
        isClassField
      )
    : findContentBindingAtOffset(
        scriptContent,
        variableName,
        scriptContent.length
      );

  return binding
    ? {
        kind: 'field',
        dictionaryKey: binding.dictionaryKey,
        fieldPath: [
          ...binding.basePath,
          ...properties.filter((name) => !ACCESSOR_PROPERTY_NAMES.has(name)),
        ],
      }
    : null;
};

/**
 * Detect what to complete at `offset`.
 *
 * @param text - Text of the document, templates included.
 * @param scriptContent - Its analyzable text (SFC templates blanked).
 * @param offset - Cursor offset.
 */
export const getCompletionContext = (
  text: string,
  scriptContent: string,
  offset: number
): CompletionContext | null => {
  const textBefore = text.slice(0, offset);

  if (KEY_ARGUMENT_PATTERN.test(textBefore)) return { kind: 'key' };

  const [, memberChain, typedProperty = ''] =
    MEMBER_CHAIN_PATTERN.exec(textBefore) ?? [];

  if (memberChain) {
    const context = getMemberChainContext(
      memberChain,
      scriptContent,
      offset - typedProperty.length
    );

    if (context) return context;
  }

  if (!OPEN_DESTRUCTURING_PATTERN.test(textBefore)) return null;

  const dictionaryKey = DESTRUCTURED_CALL_PATTERN.exec(text.slice(offset))?.[1];

  return dictionaryKey ? { kind: 'field', dictionaryKey, fieldPath: [] } : null;
};
