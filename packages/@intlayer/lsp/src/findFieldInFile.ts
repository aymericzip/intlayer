import { Position, Range } from 'vscode-languageserver/node';
import type { OffsetSpan } from './findFieldDeclaration';
import { memoizeByText } from './memoizeByText';
import { collectMessageUsages, type MessageUsage } from './usageAnalyzer';

export { escapeRegularExpression } from './escapeRegularExpression';

/** Texts whose line starts are kept: ranges come in batches over one text. */
const LINE_STARTS_CACHE_SIZE = 4;

/** Offset of the first character of each line. */
const getLineStarts = memoizeByText((text) => {
  const lineStarts = [0];

  for (
    let lineFeed = text.indexOf('\n');
    lineFeed !== -1;
    lineFeed = text.indexOf('\n', lineFeed + 1)
  ) {
    lineStarts.push(lineFeed + 1);
  }

  return lineStarts;
}, LINE_STARTS_CACHE_SIZE);

/** Line / character of an offset, by binary search over the line starts. */
const toPosition = (lineStarts: number[], offset: number): Position => {
  let low = 0;
  let high = lineStarts.length - 1;

  while (low < high) {
    const middle = Math.ceil((low + high) / 2);

    if (lineStarts[middle]! <= offset) low = middle;
    else high = middle - 1;
  }

  return Position.create(low, offset - lineStarts[low]!);
};

export const offsetToRange = (
  text: string,
  start: number,
  end: number
): Range => {
  const lineStarts = getLineStarts(text);

  return Range.create(
    toPosition(lineStarts, start),
    toPosition(lineStarts, end)
  );
};

/** Whether two paths name the same field, flat dotted names included. */
const isSameFieldPath = (first: string[], second: string[]): boolean =>
  first.join('.') === second.join('.');

/** Whether `usage` reads below a parent of `path` with a runtime key. */
const mayReadDynamically = (usage: MessageUsage, path: string[]): boolean =>
  usage.fieldPath.length < path.length &&
  usage.fieldPath.every((segment, index) => segment === path[index]);

/**
 * Where a source text reads the field `path` of `dictionaryKey`, through any
 * registered caller. Member chains span the leaf property; other usages the
 * whole expression (call, JSX element, tagged template, destructure key).
 */
export const findFieldUsageSpans = (
  text: string,
  dictionaryKey: string,
  path: string[]
): OffsetSpan[] =>
  collectMessageUsages(text).flatMap((usage) => {
    if (usage.dictionaryKey !== dictionaryKey) return [];

    // Runtime key below the field's parent (`errors[error.code]`): the field
    // may be read there.
    if (usage.dynamicAccess && mayReadDynamically(usage, path)) {
      return [usage.dynamicAccess];
    }

    // Bare variable references don't spell the field name — one hit per
    // declaration site, not per flow of the variable.
    if (usage.isBareReference || !isSameFieldPath(usage.fieldPath, path)) {
      return [];
    }

    const leafSpan = usage.fieldSpans?.at(-1);

    return [usage.kind === 'member' && leafSpan ? leafSpan : usage];
  });

/**
 * Within a single file's text, find all positions where `fieldPath` (or legacy
 * `fieldName`) is consumed from the dictionary `escapedKey` — through any
 * registered caller.
 *
 * Covers base-intlayer patterns:
 *   1. Direct destructure:      const { field } = useIntlayer("key")
 *   2. Nested destructure:      const { parent: { child } } = useIntlayer("key")
 *   3. Indirect member access:  const { parent } = useIntlayer("key"); parent.child
 *   4. Full chain access:       const content = useIntlayer("key"); content.parent.child
 *   5. Runtime key below it:    content.parent[childKey]
 *
 * …and every compat form resolved by `collectMessageUsages`: translation
 * calls (`t('parent.child')`), self calls (`formatMessage({ id })`), JSX
 * message components and lingui tagged templates.
 *
 * `fieldPath` (optional 5th parameter) is the preferred input; when omitted
 * the function derives the single-element path from `escapedField`, preserving
 * backward compatibility.
 */
export const findFieldRangesInFile = (
  text: string,
  escapedKey: string,
  _fieldName: string,
  escapedField: string,
  fieldPath?: string[]
): Range[] => {
  const dictionaryKey = escapedKey.replace(/\\([.*+?^${}()|[\]\\])/g, '$1');
  const unescapedLeaf = escapedField.replace(/\\([.*+?^${}()|[\]\\])/g, '$1');

  // Effective path: use the provided fieldPath when available, else single-element
  const path = fieldPath && fieldPath.length > 0 ? fieldPath : [unescapedLeaf];

  return findFieldUsageSpans(text, dictionaryKey, path).map(({ start, end }) =>
    offsetToRange(text, start, end)
  );
};
