/** Content key read by a file, and the file declaring it. */
export type Definition = {
  /** Key as written between quotes, alone or before a `.` or `:` path. */
  key: string;
  /** Path of the page to open. */
  path: string;
};

const LINK_CLASS_NAME = 'cursor-pointer underline-offset-2 hover:underline';

const QUOTED_TEXT = /(["'])([^"'\n]+)\1/g;

const isKeyReference = (text: string, key: string): boolean =>
  text === key || text.startsWith(`${key}.`) || text.startsWith(`${key}:`);

/**
 * Turns the keys written in the hovered Shiki token into links.
 *
 * Shiki renders some lines as a single token (diffs, template strings), so the
 * key is wrapped rather than its whole token.
 */
export const linkDefinitions = (
  target: EventTarget,
  definitions: readonly Definition[]
): void => {
  if (!(target instanceof HTMLElement)) return;
  // Only the markup of Shiki, which React does not reconcile
  if (!target.closest('pre.shiki') || target.dataset.definitionPath) return;

  for (const node of Array.from(target.childNodes)) {
    if (!(node instanceof Text)) continue;

    // From the last one: splitting the text keeps the previous offsets valid
    for (const match of [...node.data.matchAll(QUOTED_TEXT)].reverse()) {
      const text = match[2] ?? '';
      const definition = definitions.find(({ key }) =>
        isKeyReference(text, key)
      );
      if (!definition) continue;

      const link = document.createElement('span');
      link.className = LINK_CLASS_NAME;
      link.dataset.definitionPath = definition.path;

      const range = document.createRange();
      range.setStart(node, match.index + 1);
      range.setEnd(node, match.index + 1 + text.length);
      range.surroundContents(link);
    }
  }
};

/** Path of the file declaring the clicked key, if any. */
export const getDefinitionPath = (target: EventTarget): string | undefined =>
  target instanceof HTMLElement ? target.dataset.definitionPath : undefined;
