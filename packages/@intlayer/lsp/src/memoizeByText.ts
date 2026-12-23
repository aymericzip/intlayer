/**
 * Memoize a pure computation over a source text, least recently used texts
 * evicted first. One editor request runs several passes over the same document
 * version, and project scans meet the same files again and again.
 *
 * Results are shared between callers: treat them as read-only.
 *
 * @param compute - Pure function of the text.
 * @param maxEntries - Texts kept with their result.
 */
export const memoizeByText = <TResult>(
  compute: (text: string) => TResult,
  maxEntries: number
): ((text: string) => TResult) => {
  const entries = new Map<string, { result: TResult }>();

  return (text) => {
    const cached = entries.get(text);
    const entry = cached ?? { result: compute(text) };

    // Reinserted last: a map iterates in insertion order
    if (cached) entries.delete(text);

    entries.set(text, entry);

    if (entries.size > maxEntries) {
      const [oldestText] = entries.keys();

      if (oldestText !== undefined) entries.delete(oldestText);
    }

    return entry.result;
  };
};
