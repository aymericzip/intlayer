import { getBlockEnds } from './insertBlock';

/** Fence of the blocks the rich text editor shows as code. */
const FENCE_LANGUAGE = 'mdx';

const COMPONENT = /^\s*<\/?[A-Z]/;
const TABLE = /^\s*\|.*\n\s*\|?[\s:|-]+(?:\n|$)/;

const RAW_BLOCK = new RegExp(
  `^\`\`\`${FENCE_LANGUAGE}\\n([\\s\\S]*?)\\n\`\`\`$`,
  'gm'
);

/**
 * Source for the rich text editor. It has no node for a component or a table
 * and would drop them, so these blocks become code the visitor can edit.
 */
export const toRichSource = (source: string): string => {
  let start = 0;

  return getBlockEnds(source)
    .map((end) => {
      const block = source.slice(start, end).trim();
      start = end;

      return COMPONENT.test(block) || TABLE.test(block)
        ? `\`\`\`${FENCE_LANGUAGE}\n${block}\n\`\`\``
        : block;
    })
    .join('\n\n');
};

/** Page source from the Markdown of the rich text editor. */
export const fromRichSource = (richSource: string): string =>
  richSource.replaceAll(RAW_BLOCK, '$1');
