import { Container } from '@intlayer/design-system/container';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { CodeBlock, type CodeBlockProps } from '@intlayer/design-system/ide';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { useTracker } from 'react-intlayer/analytics';

type CodePanelProps = {
  /** File name or short label shown above the code, in mono. */
  label: ReactNode;
  code: string;
  lang: CodeBlockProps['lang'];
  /** Right side of the label row, for locale keys. */
  aside?: ReactNode;
  /** Drops the border and radius, for panels nested in a window. */
  isFlat?: boolean;
  className?: string;
};

/** Code sample to copy, with a mono file label. */
export const CodePanel: FC<CodePanelProps> = ({
  label,
  code,
  lang,
  aside,
  isFlat = false,
  className,
}) => {
  const { track } = useTracker();

  return (
    <Container
      roundedSize={isFlat ? 'none' : 'lg'}
      border={!isFlat}
      className={cn(
        'min-w-0 overflow-hidden border-text/10 bg-background',
        className
      )}
    >
      <div className="flex h-9 items-center gap-2 border-b border-text/10 px-4">
        {aside}
        <span className="truncate font-mono text-xs text-muted-foreground">
          {label}
        </span>
        <CopyButton
          content={code}
          onClick={() => track('code_copied')}
          className="ms-auto -me-2"
        />
      </div>
      <div dir="ltr" className="min-w-0 overflow-x-auto px-4 py-3 text-left">
        <CodeBlock lang={lang} className="text-sm">
          {code}
        </CodeBlock>
      </div>
    </Container>
  );
};
