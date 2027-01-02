import type { compileMarkdown, MarkdownCompilerOptions } from './compiler';

/** The compiler, once its chunk is loaded. */
let loadedCompiler: typeof compileMarkdown | undefined;

const loadCompiler = async (): Promise<typeof compileMarkdown> => {
  const module = await import('./compiler');
  loadedCompiler = module.compileMarkdown;

  return loadedCompiler;
};

// Loaded at import: a page with markdown needs it on its first render. An
// aborted chunk load must not escape as an unhandled rejection.
if (process.env.INTLAYER_NODE_TYPE_MARKDOWN !== 'false') {
  loadCompiler().catch(() => {});
}

/**
 * Browser version of `compileMarkdownNode.ts`: the compiler is a separate
 * chunk. Until it lands, the HTML is a promise, which the node renders once it
 * resolves.
 */
export const compileMarkdownNode = (
  markdown: string,
  options: MarkdownCompilerOptions
): string | Promise<string> =>
  loadedCompiler
    ? loadedCompiler(markdown, options)
    : loadCompiler().then((compile) => compile(markdown, options));
