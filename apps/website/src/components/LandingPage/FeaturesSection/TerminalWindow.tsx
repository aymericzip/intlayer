import { Container } from '@intlayer/design-system/container';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CommandLine } from '~/components/TranslationLandingPage/CommandLine';
import { TerminalOutput } from '~/components/TranslationLandingPage/TerminalOutput';

type TerminalWindowProps = {
  command: string;
  lines: readonly string[];
  /** Lines already printed. */
  shownCount: number;
  /** Selector in the title bar. */
  selector: ReactNode;
};

/** Terminal with a command to copy and what it prints. */
export const TerminalWindow: FC<TerminalWindowProps> = ({
  command,
  lines,
  shownCount,
  selector,
}) => {
  const { copyLabel } = useIntlayer('features-story');

  return (
    <Container
      roundedSize="lg"
      transparency="none"
      border
      dir="ltr"
      className="h-full overflow-hidden shadow-lg"
    >
      <div className="flex shrink-0 items-center gap-2 border-b bg-card px-3 py-1.5">
        <span className="size-3 rounded-full bg-error" />
        <span className="size-3 rounded-full bg-yellow-500" />
        <span className="size-3 rounded-full bg-green-500" />
        <div className="ms-auto">{selector}</div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-3 md:gap-3 md:p-5">
        <CommandLine
          command={command}
          copyLabel={copyLabel.value}
          className="max-md:text-xs"
        />
        <TerminalOutput
          lines={lines}
          shownCount={shownCount}
          className="leading-5 max-md:text-[11px]"
        />
      </div>
    </Container>
  );
};
