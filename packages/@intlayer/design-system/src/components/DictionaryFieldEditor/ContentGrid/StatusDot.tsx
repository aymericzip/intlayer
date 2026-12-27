'use client';

import { Lock, WandSparkles } from '@components/Icons';
import { cn } from '@utils/cn';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { CellStatus } from './cellStatus';

export type StatusDotProps = {
  status: CellStatus;
  className?: string;
};

/**
 * AI accent, built from palette tokens only (no off-palette hue): AI states
 * are told apart by the WandSparkles icon, not by colour.
 */
export const AI_TEXT_CLASS_NAME = 'text-text';
/** Hover background of AI actions. */
export const AI_HOVER_CLASS_NAME = 'hover:bg-text/10';
/** Border of AI actions and surfaces. */
export const AI_BORDER_CLASS_NAME = 'border-text/30';
/** Background of AI surfaces (review banners). */
export const AI_SURFACE_CLASS_NAME = 'bg-text/5';

/**
 * One attention marker per status. Each status has its own shape, so the
 * marker still reads without colour (colour-blind users, greyscale). A value
 * that needs nothing shows no marker: only its label, for screen readers.
 */
export const StatusDot: FC<StatusDotProps> = ({ status, className }) => {
  const {
    statusMissing,
    statusEdited,
    statusAI,
    statusDone,
    statusIdentical,
    statusLocked,
    statusReadonly,
  } = useIntlayer('content-grid');

  const labels: Record<CellStatus, string> = {
    missing: statusMissing.value,
    edited: statusEdited.value,
    ai: statusAI.value,
    done: statusDone.value,
    identical: statusIdentical.value,
    locked: statusLocked.value,
    readonly: statusReadonly.value,
  };

  const renderMarker = () => {
    switch (status) {
      case 'missing':
        return (
          <span className="block size-2.5 rounded-full border-2 border-warning" />
        );
      case 'edited':
        return <span className="block size-2 rounded-full bg-warning" />;
      case 'ai':
        return <WandSparkles className={cn('size-3.5', AI_TEXT_CLASS_NAME)} />;
      case 'identical':
        return (
          <span className="font-mono text-xs leading-none font-bold text-warning">
            =
          </span>
        );
      case 'locked':
        return <Lock className="size-3 text-neutral" />;
      default:
        return null;
    }
  };

  if (status === 'readonly') return null;
  if (status === 'done') return <span className="sr-only">{labels.done}</span>;

  return (
    <span
      className={cn(
        'inline-flex size-4 shrink-0 items-center justify-center',
        className
      )}
      title={labels[status]}
    >
      {renderMarker()}
      <span className="sr-only">{labels[status]}</span>
    </span>
  );
};
