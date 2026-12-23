import type {
  BundledLanguage,
  Highlighter,
} from '@intlayer/design-system/shiki-bundle';
import { SHIKI_THEMES } from '@intlayer/design-system/shiki-themes';
import { useEffect, useMemo, useState } from 'react';
import type { HighlightedLine } from './highlightedLine';

/** Languages of the samples; `ansi` colours the output of a terminal. */
export type HighlightLanguage = BundledLanguage | 'ansi';

const loadHighlighter = async (
  language: HighlightLanguage
): Promise<Highlighter> => {
  const { getSingletonHighlighter } =
    await import('@intlayer/design-system/shiki-bundle');

  return getSingletonHighlighter({
    langs: language === 'ansi' ? [] : [language],
    themes: Object.values(SHIKI_THEMES),
  });
};

/**
 * Shiki tokens of a text, line by line, for samples that `CodeBlock` cannot
 * render: lines shown one by one, or words that must not break. Once Shiki is
 * loaded, a changed text is coloured in the same render.
 *
 * @returns `undefined` until Shiki is loaded.
 */
export const useHighlightedLines = (
  code: string,
  language: HighlightLanguage
): readonly HighlightedLine[] | undefined => {
  const [loaded, setLoaded] = useState<{
    highlighter: Highlighter;
    language: HighlightLanguage;
  }>();

  useEffect(() => {
    let isCancelled = false;

    loadHighlighter(language)
      .then((highlighter) => {
        if (!isCancelled) setLoaded({ highlighter, language });
      })
      // The text stays readable without its colours
      .catch(console.error);

    return () => {
      isCancelled = true;
    };
  }, [language]);

  return useMemo(() => {
    if (loaded?.language !== language) return undefined;

    const { tokens } = loaded.highlighter.codeToTokens(code, {
      lang: language,
      themes: SHIKI_THEMES,
      defaultColor: false,
    });

    return tokens.map((line) =>
      line.map(({ content, htmlStyle }) => ({ content, style: htmlStyle }))
    );
  }, [loaded, code, language]);
};
