import { compileMarkdown, type MarkdownCompilerOptions } from './compiler';

/**
 * Compiles the markdown of a content node in place. Browser builds swap this
 * module for `compileMarkdownNode.browser.ts` (the `browser` field of
 * package.json), which loads the compiler on demand.
 *
 * @param markdown - Markdown source of the node.
 * @param options - Compiler options, such as the components.
 * @returns The HTML, or a promise of it while the compiler loads.
 */
export const compileMarkdownNode = (
  markdown: string,
  options: MarkdownCompilerOptions
): string | Promise<string> => compileMarkdown(markdown, options);
