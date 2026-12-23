import { cn } from '@utils/cn';
import type { FC } from 'react';
import { BundleChunks } from './BundleChunks';
import { CheckRow } from './CheckRow';
import type { ScanCheckResult, ScanChecks } from './types';
import { useScanCheckGroups } from './useScanCheckGroups';

const SQUARE_CLASS_NAMES: Record<
  NonNullable<ScanCheckResult['status']>,
  string
> = {
  started: 'bg-text/15',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
};

type CheckGroupsProps = {
  checks: ScanChecks;
  isScanning?: boolean;
};

/**
 * Every check by subject, with one square per check beside each title. Checks
 * without a result are only listed while they are awaited.
 */
export const CheckGroups: FC<CheckGroupsProps> = ({
  checks,
  isScanning = false,
}) => {
  const groups = useScanCheckGroups()
    .map((group) => ({
      ...group,
      checks: isScanning
        ? group.checks
        : group.checks.filter(({ id }) => checks[id]),
    }))
    .filter((group) => group.checks.length > 0);

  return groups.map(({ id, title, description, Icon, checks: definitions }) => (
    <section
      key={id}
      className="grid gap-x-10 gap-y-4 border-t border-text/10 p-6 @3xl:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] @3xl:px-10 @3xl:py-8"
    >
      <div className="flex flex-col gap-2">
        <h3 className="flex items-center gap-2.5 text-lg font-medium text-text">
          <Icon aria-hidden className="size-4.5 shrink-0" />
          {title}
        </h3>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        <div aria-hidden className="mt-2 flex gap-1">
          {definitions.map((definition) => (
            <span
              key={definition.id}
              className={cn(
                'size-2.5 transition-colors duration-500',
                SQUARE_CLASS_NAMES[checks[definition.id]?.status ?? 'started']
              )}
            />
          ))}
        </div>
      </div>
      <div className="min-w-0">
        {definitions.map((definition) => (
          <CheckRow
            key={definition.id}
            label={definition.label}
            description={definition.description}
            result={checks[definition.id]}
            isScanning={isScanning}
          />
        ))}
        {id === 'bundle' && <BundleChunks checks={checks} />}
      </div>
    </section>
  ));
};
