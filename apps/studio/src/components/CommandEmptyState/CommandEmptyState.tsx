import type { LucideIcon } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { CopyableCode } from '#components/EmptyState/SetupSteps';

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
      <CopyableCode
        key={command}
        code={command}
        className="max-w-full overflow-x-auto text-sm"
      />
    ))}
  </EmptyState>
);
