import { useHasBecomeVisible } from '@intlayer/design-system/hooks';
import type {
  BundledLanguage,
  Highlighter,
} from '@intlayer/design-system/shiki-bundle';
import {
  SHIKI_COLOR_REPLACEMENTS,
  SHIKI_THEMES,
} from '@intlayer/design-system/shiki-themes';
import { type RefObject, useEffect, useMemo, useState } from 'react';
import type { HighlightedLine } from './highlightedLine';

/** Languages of the samples; `ansi` colours the output of a terminal. */
export type HighlightLanguage = BundledLanguage | 'ansi';

type HighlightedLines<ElementType extends HTMLElement> = {
  /** Goes on the element showing the text: Shiki loads as it comes near. */
  elementRef: RefObject<ElementType | null>;
  /** `undefined` until Shiki is loaded. */
  highlightedLines: readonly HighlightedLine[] | undefined;
};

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
 */
export const useHighlightedLines = <ElementType extends HTMLElement>(
  code: string,
  language: HighlightLanguage
): HighlightedLines<ElementType> => {
  const { elementRef, hasBecomeVisible } = useHasBecomeVisible<ElementType>();
  const [loaded, setLoaded] = useState<{
    highlighter: Highlighter;
    language: HighlightLanguage;
  }>();

  useEffect(() => {
    if (!hasBecomeVisible) return;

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
  }, [language, hasBecomeVisible]);

  const highlightedLines = useMemo(() => {
    if (loaded?.language !== language) return undefined;

    const { tokens } = loaded.highlighter.codeToTokens(code, {
      lang: language,
      themes: SHIKI_THEMES,
      colorReplacements: SHIKI_COLOR_REPLACEMENTS,
      defaultColor: false,
    });

    return tokens.map((line) =>
      line.map(({ content, htmlStyle }) => ({ content, style: htmlStyle }))
    );
  }, [loaded, code, language]);

  return { elementRef, highlightedLines };
};
