import { startDynamic, useLoadDynamic } from '../client/useLoadDynamic';
import type { compileMarkdown } from './processor';

const COMPILER_CACHE_KEY = 'markdown-compiler';

const loadMarkdownCompiler = (): Promise<typeof compileMarkdown> =>
  import('./processor').then((module) => module.compileMarkdown);

/**
 * Browser version of `markdownCompiler.ts`: the compiler is a separate chunk,
 * requested by the first render that needs it and read the Suspense way.
 */
export const useMarkdownCompiler = (): typeof compileMarkdown =>
  useLoadDynamic(
    COMPILER_CACHE_KEY,
    startDynamic(COMPILER_CACHE_KEY, loadMarkdownCompiler)
  );
