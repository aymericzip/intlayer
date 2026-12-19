/** A markdown document split into its front matter block and its body. */
export type SplitFrontMatter = {
  /** Raw front matter block, delimiters and trailing newline included. */
  frontMatter: string;
  body: string;
};

const FRONT_MATTER_PATTERN = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/;
const OPENING_DELIMITER_PATTERN = /^---\r?\n/;
const CLOSING_DELIMITER_PATTERN = /\r?\n---[ \t]*(?:\r?\n)?$/;

/**
 * Separates a leading `---` front matter block from the document body so the
 * body can be edited alone and the block re-attached on write.
 */
export const splitFrontMatter = (markdown: string): SplitFrontMatter => {
  const frontMatter = FRONT_MATTER_PATTERN.exec(markdown)?.[0] ?? '';

  return { frontMatter, body: markdown.slice(frontMatter.length) };
};

/** YAML of a front matter block, without its `---` delimiters. */
export const getFrontMatterYaml = (frontMatter: string): string =>
  frontMatter
    // Closing first: an empty block shares its line break with the opening
    .replace(CLOSING_DELIMITER_PATTERN, '')
    .replace(OPENING_DELIMITER_PATTERN, '');

/** Front matter block holding the given YAML. */
export const buildFrontMatter = (yaml: string): string => `---\n${yaml}\n---\n`;

/** Puts a front matter block back in front of the body it was split from. */
export const joinFrontMatter = (frontMatter: string, body: string): string =>
  frontMatter && !frontMatter.endsWith('\n')
    ? `${frontMatter}\n${body}`
    : `${frontMatter}${body}`;
