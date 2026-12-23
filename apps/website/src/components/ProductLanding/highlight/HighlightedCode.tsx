import type { CSSProperties, FC } from 'react';
import type { HighlightedLine } from './highlightedLine';
import {
  type HighlightLanguage,
  useHighlightedLines,
} from './useHighlightedLines';

type HighlightedTokensProps = { tokens: HighlightedLine };

/** Coloured tokens of a line, to place in an element of class `shiki`. */
export const HighlightedTokens: FC<HighlightedTokensProps> = ({ tokens }) =>
  tokens.map(({ content, style }, index) => (
    // oxlint-disable-next-line react/no-array-index-key -- tokens may repeat
    <span key={`${index}-${content}`} style={style as CSSProperties}>
      {content}
    </span>
  ));

type HighlightedCodeProps = {
  code: string;
  language: HighlightLanguage;
};

/** Short inline sample coloured by Shiki, wrapping like the text around it. */
export const HighlightedCode: FC<HighlightedCodeProps> = ({
  code,
  language,
}) => {
  const { elementRef, highlightedLines: lines } =
    useHighlightedLines<HTMLElement>(code, language);

  return (
    <code ref={elementRef} className="shiki font-mono">
      {lines
        ? lines.map((line, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- lines may repeat
            <span key={index}>
              {index > 0 && '\n'}
              <HighlightedTokens tokens={line} />
            </span>
          ))
        : code}
    </code>
  );
};
