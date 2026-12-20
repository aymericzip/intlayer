import type { UsageTarget } from './resolveDictionaryTarget';
import { collectMessageUsages, type MessageUsage } from './usageAnalyzer';

/** A field value preview, shown at the end of the line reading the field. */
export type ValueHint = {
  /** Offset of the end of the line, `\r` excluded. */
  offset: number;
  /** The preview text. */
  label: string;
};

/** Resolves the preview of a field, or `null` when there is none. */
export type ValuePreviewResolver = (
  target: UsageTarget
) => string | null | Promise<string | null>;

/**
 * Whether a usage reads a field worth previewing. Dictionary-level calls,
 * destructuring declarations and bare content variables read no single value.
 */
const isPreviewableUsage = (usage: MessageUsage): boolean =>
  usage.kind !== 'namespace' &&
  usage.kind !== 'destructure' &&
  usage.fieldPath.length > 0;

/** Offset of the end of the line holding `offset`, before any `\r\n`. */
const getLineEndOffset = (text: string, offset: number): number => {
  const newlineOffset = text.indexOf('\n', offset);
  const lineEnd = newlineOffset === -1 ? text.length : newlineOffset;

  return text[lineEnd - 1] === '\r' ? lineEnd - 1 : lineEnd;
};

/**
 * One value preview per line reading a dictionary field, anchored at the end
 * of that line: `content.title` → `Welcome`.
 *
 * @param text - Analyzable source text (SFC templates already blanked).
 * @param resolvePreview - Turns a usage into its preview.
 * @param isInRange - Keeps only the usages the client asked hints for.
 */
export const collectValueHints = async (
  text: string,
  resolvePreview: ValuePreviewResolver,
  isInRange: (offset: number) => boolean = () => true
): Promise<ValueHint[]> => {
  const hintsByLineEnd = new Map<number, ValueHint>();

  for (const usage of collectMessageUsages(text)) {
    if (!isPreviewableUsage(usage) || !isInRange(usage.end)) continue;

    const lineEnd = getLineEndOffset(text, usage.end);

    // First usage of the line wins: one preview per line stays readable
    if (hintsByLineEnd.has(lineEnd)) continue;

    const label = await resolvePreview(usage);

    if (label) hintsByLineEnd.set(lineEnd, { offset: lineEnd, label });
  }

  return [...hintsByLineEnd.values()];
};
