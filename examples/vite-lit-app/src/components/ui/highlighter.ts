import {
  createHighlighterCore,
  type HighlighterCore,
  type LanguageInput,
  type ThemedToken,
} from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

/** Languages the code blocks of the showcase are highlighted in. */
export type CodeLanguage = 'typescript' | 'markdown' | 'html' | 'shellscript';

/**
 * Each grammar is its own chunk, fetched the first time a block needs it.
 * TypeScript comes with `es-tag-html`, which highlights the markup of Lit's
 * `html` tagged templates.
 */
const LANGUAGE_LOADERS: Record<CodeLanguage, () => LanguageInput> = {
  typescript: () =>
    Promise.all([
      import('shiki/langs/typescript.mjs'),
      import('shiki/langs/es-tag-html.mjs'),
    ]).then(([typescript, esTagHtml]) => [
      ...typescript.default,
      ...esTagHtml.default,
    ]),
  markdown: () => import('shiki/langs/markdown.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  shellscript: () => import('shiki/langs/shellscript.mjs'),
};

/** Set once the highlighter is ready, for synchronous reads. */
let readyHighlighter: HighlighterCore | undefined;

/**
 * Fine-grained highlighter: two themes and the JavaScript regex engine, so no
 * Oniguruma WASM and no bundle of every grammar is shipped.
 */
const highlighterPromise = createHighlighterCore({
  engine: createJavaScriptRegexEngine(),
  themes: [
    import('shiki/themes/github-light.mjs'),
    import('shiki/themes/github-dark.mjs'),
  ],
}).then((highlighter) => {
  readyHighlighter = highlighter;

  return highlighter;
});

/** One load per language, shared by the blocks asking at the same time. */
const languageLoads = new Map<CodeLanguage, Promise<void>>();
const loadedLanguages = new Set<CodeLanguage>();

/** Fetches the grammar of the language, once. */
export const loadLanguage = (language: CodeLanguage): Promise<void> => {
  const pendingLoad =
    languageLoads.get(language) ??
    highlighterPromise
      .then((highlighter) =>
        highlighter.loadLanguage(LANGUAGE_LOADERS[language]())
      )
      .then(() => {
        loadedLanguages.add(language);
      });

  languageLoads.set(language, pendingLoad);

  return pendingLoad;
};

/**
 * Tokenizes the code with both themes, or returns `undefined` while the
 * highlighter or the grammar is still loading. Each token carries its colours
 * as `--shiki-light` / `--shiki-dark`, so a theme switch needs no new pass.
 */
export const tokenizeCode = (
  code: string,
  language: CodeLanguage
): ThemedToken[][] | undefined => {
  if (!readyHighlighter || !loadedLanguages.has(language)) return undefined;

  return readyHighlighter.codeToTokens(code, {
    lang: language,
    themes: { light: 'github-light', dark: 'github-dark' },
    defaultColor: false,
  }).tokens;
};
