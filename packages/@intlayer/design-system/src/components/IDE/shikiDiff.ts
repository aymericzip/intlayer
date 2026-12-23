import type { codeToHtml } from './shikiBundle';

// Derived: `@shikijs/types` is not a direct dependency
type ShikiTransformer = NonNullable<
  Parameters<typeof codeToHtml>[1]['transformers']
>[number];

/** Diff markers, mapped to the class shared with the `[!code ++]` notation. */
const DIFF_CLASS_NAMES: Record<string, 'add' | 'remove'> = {
  '+': 'add',
  '-': 'remove',
};

/** File headers of a unified diff (`--- a/file`, `+++ b/file`). */
const DIFF_FILE_HEADER = /^(?:---|\+\+\+) /;

/**
 * Marks the added and removed lines of `diff` code blocks with the
 * `diff add` / `diff remove` classes.
 *
 * The stylesheet draws the `+` / `-` sign in the gutter, so the marker is
 * replaced by a space in the code to keep the lines aligned.
 */
export const transformerDiffLanguage: ShikiTransformer = {
  name: 'intlayer:diff-language',
  line(lineElement, lineNumber) {
    if (this.options.lang !== 'diff') return;

    const sourceLine = (this.tokens[lineNumber - 1] ?? [])
      .map(({ content }) => content)
      .join('');
    const className = DIFF_CLASS_NAMES[sourceLine.charAt(0)];

    if (!className || DIFF_FILE_HEADER.test(sourceLine)) return;

    this.addClassToHast(lineElement, ['diff', className]);

    const [firstToken] = lineElement.children;
    if (firstToken?.type !== 'element') return;

    const [text] = firstToken.children;
    if (text?.type === 'text') text.value = ` ${text.value.slice(1)}`;
  },
};
