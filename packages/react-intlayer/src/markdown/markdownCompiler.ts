import { compileMarkdown } from './processor';

/**
 * The markdown compiler, imported statically: a server renders in place on its
 * first render. Browser builds swap this module for
 * `markdownCompiler.browser.ts` (the `browser` field of package.json), which
 * loads it on demand.
 */
export const useMarkdownCompiler = (): typeof compileMarkdown =>
  compileMarkdown;
