import type { LiveState } from '@intlayer/core/live';

/** Keys whose value differs, added and removed ones included. */
const getChangedKeys = (
  previous: Record<string, unknown> = {},
  next: Record<string, unknown> = {}
): string[] =>
  [...new Set([...Object.keys(previous), ...Object.keys(next)])].filter(
    (key) => JSON.stringify(previous[key]) !== JSON.stringify(next[key])
  );

/**
 * Names what changed between two states of `intlayer live`: flags (value,
 * rules or content), then dictionaries.
 *
 * @example
 * getLiveChanges({ flags: { beta: false } }, { flags: { beta: true } });
 * // ['beta']
 */
export const getLiveChanges = (
  previous: LiveState,
  next: LiveState
): string[] => [
  ...new Set([
    ...getChangedKeys(previous.flags, next.flags),
    ...getChangedKeys(previous.flagDefinitions, next.flagDefinitions),
    ...getChangedKeys(previous.dictionaries, next.dictionaries),
  ]),
];
