import { isDeepStrictEqual } from 'node:util';
import { isContentNode } from '@intlayer/types/nodeType';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Applies to a message file the changes made to its content, and only them.
 *
 * Reading a message and writing it back may spell it differently
 * (`{{ name }}` → `{{name}}`, `key_plural` → `key_other`). Comparing both
 * spellings on each side tells what really changed, so the messages that did
 * not keep their source, whatever the format.
 *
 * @param source - Content of the file.
 * @param previous - What writing `source` back, unchanged, gives.
 * @param next - What writing the new content gives.
 */
export const patchContent = (
  source: unknown,
  previous: unknown,
  next: unknown
): unknown => {
  if (isDeepStrictEqual(previous, next)) return source;

  if (isRecord(source) && isRecord(previous) && isRecord(next)) {
    const patched: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(source)) {
      if (Object.hasOwn(next, key)) {
        patched[key] = patchContent(value, previous[key], next[key]);
      } else if (!Object.hasOwn(previous, key)) {
        patched[key] = value;
      }
    }

    for (const [key, value] of Object.entries(next)) {
      const isUnchanged =
        Object.hasOwn(previous, key) && isDeepStrictEqual(previous[key], value);

      if (!Object.hasOwn(source, key) && !isUnchanged) patched[key] = value;
    }

    return patched;
  }

  if (
    Array.isArray(source) &&
    Array.isArray(previous) &&
    Array.isArray(next) &&
    source.length === previous.length &&
    source.length === next.length
  ) {
    return source.map((item, index) =>
      patchContent(item, previous[index], next[index])
    );
  }

  return next;
};

/**
 * Value of the fields of `own` in another content: what a source must hold
 * once merged with the others, without receiving their fields.
 */
export const pickOwnFields = (content: unknown, own: unknown): unknown => {
  if (content === undefined) return own;

  if (!isRecord(content) || !isRecord(own)) return content;
  if (isContentNode(content) || isContentNode(own)) return content;

  return Object.fromEntries(
    Object.entries(own).map(([key, value]) => [
      key,
      pickOwnFields(content[key], value),
    ])
  );
};

/**
 * Content completed with the fields of another one that it leaves out, the
 * items of an array keeping their position.
 */
export const completeContent = (content: unknown, other: unknown): unknown => {
  if (content === undefined) return other;

  if (Array.isArray(content) && Array.isArray(other)) {
    return Array.from(
      { length: Math.max(content.length, other.length) },
      (_, index) => completeContent(content[index], other[index])
    );
  }

  if (!isRecord(content) || !isRecord(other)) return content;
  if (isContentNode(content) || isContentNode(other)) return content;

  return {
    ...other,
    ...Object.fromEntries(
      Object.entries(content).map(([key, value]) => [
        key,
        completeContent(value, other[key]),
      ])
    ),
  };
};
