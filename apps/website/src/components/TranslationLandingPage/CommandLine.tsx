import { CopyButton } from '@intlayer/design-system/copy-button';
import { cn } from '@intlayer/design-system/utils';
import { type FC, Fragment, type ReactNode } from 'react';
import { HighlightedTokens } from '~/components/ProductLanding/highlight/HighlightedCode';
import {
  type HighlightedLine,
  sliceLine,
} from '~/components/ProductLanding/highlight/highlightedLine';
import { useHighlightedLines } from '~/components/ProductLanding/highlight/useHighlightedLines';

type CommandLineProps = {
  command: string;
  copyLabel: string;
  className?: string;
  /** Controls after the copy button. */
  children?: ReactNode;
};

type CommandWord = { text: string; tokens: HighlightedLine };

/** Words of a command, each with its coloured tokens. */
const getCommandWords = (
  command: string,
  line: HighlightedLine
): CommandWord[] => {
  let offset = 0;

  return command.split(' ').map((text) => {
    const start = offset;
    offset += text.length + 1;

    return { text, tokens: sliceLine(line, start, start + text.length) };
  });
};

/** Command to copy. Commands read left to right in every language. */
export const CommandLine: FC<CommandLineProps> = ({
  command,
  copyLabel,
  className,
  children,
}) => {
  const { elementRef, highlightedLines } = useHighlightedLines<HTMLElement>(
    command,
    'bash'
  );
  const [line] = highlightedLines ?? [];
  const words = getCommandWords(command, line ?? [{ content: command }]);

  return (
    <div
      dir="ltr"
      className={cn('flex items-start gap-3 font-mono text-sm', className)}
    >
      <span aria-hidden className="py-1 text-muted-foreground select-none">
        $
      </span>
      <code
        ref={elementRef}
        className="shiki min-w-0 flex-1 py-1 text-left wrap-break-word text-foreground"
      >
        {words.map(({ text, tokens }, index) => (
          // Breaks between the words only, never inside a flag
          // oxlint-disable-next-line react/no-array-index-key -- words may repeat
          <Fragment key={`${index}-${text}`}>
            {index > 0 && ' '}
            <span className="inline-block max-w-full">
              <HighlightedTokens tokens={tokens} />
            </span>
          </Fragment>
        ))}
      </code>
      <CopyButton content={command} label={copyLabel} size="icon-md" />
      {children}
    </div>
  );
};
