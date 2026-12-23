import { cn } from '@intlayer/design-system/utils';
import { type FC, useMemo } from 'react';
import { HighlightedTokens } from '~/components/ProductLanding/highlight/HighlightedCode';
import { useHighlightedLines } from '~/components/ProductLanding/highlight/useHighlightedLines';
import { colorizeOutput } from './colorizeOutput';

type TerminalOutputProps = {
  lines: readonly string[];
  /** Lines already printed; the others keep their place. */
  shownCount?: number;
  className?: string;
};

/** Printed lines of the CLI, always from left to right. */
export const TerminalOutput: FC<TerminalOutputProps> = ({
  lines,
  shownCount = lines.length,
  className,
}) => {
  const output = useMemo(() => lines.map(colorizeOutput).join('\n'), [lines]);
  const highlightedLines = useHighlightedLines(output, 'ansi');

  return (
    <div
      dir="ltr"
      className={cn(
        'shiki text-left font-mono text-xs leading-6 wrap-anywhere whitespace-pre-wrap text-muted-foreground md:text-[13px]',
        className
      )}
    >
      {lines.map((line, index) => (
        <div
          key={`${index}-${line}`}
          className={cn(
            index >= shownCount && 'invisible',
            index === lines.length - 1 && 'text-foreground'
          )}
        >
          <HighlightedTokens
            tokens={highlightedLines?.[index] ?? [{ content: line }]}
          />
        </div>
      ))}
    </div>
  );
};
