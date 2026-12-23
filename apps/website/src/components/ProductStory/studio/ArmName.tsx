import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { SampleArm } from './experimentSample';

type ArmNameProps = { arm: SampleArm };

/** Name of an arm, with the color of its line in the chart. */
export const ArmName: FC<ArmNameProps> = ({ arm }) => {
  const { controlLabel } = useIntlayer('experiment-studio');
  const isControl = arm === 'default';

  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        className={cn(
          'size-2 shrink-0 rounded-full',
          isControl ? 'bg-text' : 'bg-blue-600 dark:bg-blue-400'
        )}
      />
      <span className="truncate font-mono text-xs">{arm}</span>
      {isControl && (
        <span className="hidden rounded-full bg-text/5 px-2 py-0.5 text-xs text-muted-foreground md:block">
          {controlLabel}
        </span>
      )}
    </span>
  );
};
