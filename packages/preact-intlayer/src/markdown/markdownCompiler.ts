import type { ComponentChildren, FunctionComponent } from 'preact';
import {
  compileMarkdown,
  type MarkdownCompilerOptions,
  type ParsedMarkdown,
} from './compiler';

export type CompiledMarkdownProps = {
  markdown: string | ParsedMarkdown;
  options: MarkdownCompilerOptions;
};

/**
 * Compiles and renders markdown in place. Browser builds swap this module for
 * `markdownCompiler.browser.ts` (the `browser` field of package.json), which
 * loads the compiler on demand.
 */
export const CompiledMarkdown: FunctionComponent<CompiledMarkdownProps> = ({
  markdown,
  options,
}) => compileMarkdown(markdown, options) as ComponentChildren;
