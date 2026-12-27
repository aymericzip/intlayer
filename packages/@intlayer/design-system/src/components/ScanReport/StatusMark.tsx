import { Check, TriangleAlert, X } from '@components/Icons';
import { cn } from '@utils/cn';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ScanCheckResult } from './types';

type StatusMarkProps = {
  status: ScanCheckResult['status'];
  isScanning?: boolean;
  className?: string;
};

const TILE_CLASS_NAME =
  'flex size-5 shrink-0 items-center justify-center rounded-md';

/** Tile telling the status of a check, by its color, icon and hidden text. */
export const StatusMark: FC<StatusMarkProps> = ({
  status,
  isScanning = false,
  className,
}) => {
  const { statuses } = useIntlayer('scan-report');

  if (status === 'success') {
    return (
      <span
        className={cn(TILE_CLASS_NAME, 'bg-success/15 text-success', className)}
      >
        <Check aria-hidden className="size-3.5" strokeWidth={3} />
        <span className="sr-only">{statuses.success}</span>
      </span>
    );
  }
  if (status === 'warning') {
    return (
      <span
        className={cn(TILE_CLASS_NAME, 'bg-warning/15 text-warning', className)}
      >
        <TriangleAlert aria-hidden className="size-3.5" strokeWidth={2.5} />
        <span className="sr-only">{statuses.warning}</span>
      </span>
    );
  }
  if (status === 'error') {
    return (
      <span
        className={cn(TILE_CLASS_NAME, 'bg-error/15 text-error', className)}
      >
        <X aria-hidden className="size-3.5" strokeWidth={3} />
        <span className="sr-only">{statuses.error}</span>
      </span>
    );
  }

  return (
    <span className={cn(TILE_CLASS_NAME, className)}>
      <span
        aria-hidden
        className={cn(
          'size-2 rounded-[2px] bg-text/20',
          isScanning && 'animate-pulse motion-reduce:animate-none'
        )}
      />
      {!isScanning && <span className="sr-only">{statuses.pending}</span>}
    </span>
  );
};
