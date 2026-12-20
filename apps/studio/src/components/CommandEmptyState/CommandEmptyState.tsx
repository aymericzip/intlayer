import { CopyButton } from '@intlayer/design-system/copy-button';
import { CodeBlock } from '@intlayer/design-system/ide';
import type { LucideIcon } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { EmptyState } from '#components/EmptyState/EmptyState';

type CommandEmptyStateProps = {
  /** Icon shown above the title. */
  Icon: LucideIcon;
  title: ReactNode;
  description: ReactNode;
  /** Shell commands that fill the empty page, in order, each with a copy button. */
  commands: string[];
};

/** Empty state telling how to fill a page from the terminal. */
export const CommandEmptyState: FC<CommandEmptyStateProps> = ({
  Icon,
  title,
  description,
  commands,
}) => (
  <EmptyState Icon={Icon} title={title} description={description}>
    {commands.map((command) => (
      <div
        key={command}
        dir="ltr"
        className="flex items-center gap-2 rounded-lg bg-neutral/10 px-3 py-2 text-sm"
      >
        <CodeBlock lang="bash">{command}</CodeBlock>
        <CopyButton content={command} />
      </div>
    ))}
  </EmptyState>
);
