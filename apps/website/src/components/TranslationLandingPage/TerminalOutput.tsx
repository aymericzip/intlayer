import { cn } from '@intlayer/design-system/utils';
import { type FC, useMemo } from 'react';
import { HighlightedTokens } from '~/components/ProductLanding/highlight/HighlightedCode';
import { useHighlightedLines } from '~/components/ProductLanding/highlight/useHighlightedLines';
import { ACTIVE_LINE, ACTIVE_LINE_TRANSITION } from './activeLine';
import { colorizeOutput, removeColors } from './colorizeOutput';

type TerminalOutputProps = {
  lines: readonly string[];
  /** Lines already printed; the others keep their place. */
  shownCount?: number;
  /** Whether a line is lit. */
  isLineActive?: (line: string) => boolean;
  /** Called with the line under the pointer, or nothing once it leaves. */
  onPointLine?: (line?: string) => void;
  className?: string;
};

/** Printed lines of the CLI, always from left to right. */
export const TerminalOutput: FC<TerminalOutputProps> = ({
  lines,
  shownCount = lines.length,
  isLineActive,
  onPointLine,
  className,
}) => {
  const output = useMemo(() => lines.map(colorizeOutput).join('\n'), [lines]);
  const { elementRef, highlightedLines } = useHighlightedLines<HTMLDivElement>(
    output,
    'ansi'
  );

  return (
    <div
      ref={elementRef}
      dir="ltr"
      className={cn(
        'shiki text-left font-mono text-xs leading-6 wrap-anywhere whitespace-pre-wrap text-muted-foreground md:text-[13px]',
        className
      )}
    >
      {lines.map((line, index) => (
        <div
          key={`${index}-${line}`}
          onPointerEnter={() => onPointLine?.(line)}
          onPointerLeave={() => onPointLine?.()}
          className={cn(
            isLineActive && ACTIVE_LINE_TRANSITION,
            isLineActive?.(line) && ACTIVE_LINE,
            index >= shownCount && 'invisible',
            index === lines.length - 1 && 'text-foreground'
          )}
        >
          <HighlightedTokens
            tokens={
              highlightedLines?.[index] ?? [{ content: removeColors(line) }]
            }
          />
        </div>
      ))}
    </div>
  );
};
