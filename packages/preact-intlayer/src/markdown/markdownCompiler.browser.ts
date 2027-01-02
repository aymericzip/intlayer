import type { FunctionComponent } from 'preact';
import { lazy } from 'preact/compat';
import type { CompiledMarkdownProps } from './markdownCompiler';

/**
 * Browser version of `markdownCompiler.ts`: the compiler is a separate chunk,
 * requested by the first render that needs it.
 */
export const CompiledMarkdown: FunctionComponent<CompiledMarkdownProps> = lazy(
  async () => {
    const { compileMarkdown } = await import('./compiler');

    return {
      default: (({ markdown, options }) =>
        compileMarkdown(
          markdown,
          options
        )) as FunctionComponent<CompiledMarkdownProps>,
    };
  }
);
