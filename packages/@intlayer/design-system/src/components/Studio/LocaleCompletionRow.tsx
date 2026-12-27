'use client';

import { useHasBecomeVisible } from '@hooks/useHasBecomeVisible';
import { cn } from '@utils/cn';
import type { FC, ReactNode } from 'react';
import { AnimatedNumber } from '../AnimatedNumber';

const COMPLETION_FORMAT = { style: 'percent' } as const;

type LocaleCompletionRowProps = {
  locale: string;
  localeName: ReactNode;
  /** Mark of the default locale. */
  tag?: ReactNode;
  /** Share of the texts translated, in `[0, 1]`. */
  completionRate: number;
  /** Number of missing texts, e.g. `12 missing`. */
  missing?: ReactNode;
  /** Reserves the column of missing texts, so that the bars stay aligned. */
  hasMissingColumn: boolean;
  /** Makes the row focusable, and runs when it receives the focus. */
  onFocus?: () => void;
};

/**
 * Completion of one locale: its name, a bar, then its figures. The bar fills
 * with the percentage, once on screen.
 */
export const LocaleCompletionRow: FC<LocaleCompletionRowProps> = ({
  locale,
  localeName,
  tag,
  completionRate,
  missing,
  hasMissingColumn,
  onFocus,
}) => {
  // The track is observed: the bar itself has no width before it fills
  const { elementRef: trackRef, hasBecomeVisible } =
    useHasBecomeVisible<HTMLSpanElement>('0px');
  const completion = `${Math.round(completionRate * 100)}%`;

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the focus only reveals more rows, the button does the same
    <li
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusing a locale unfolds the list
      tabIndex={onFocus ? 0 : undefined}
      onFocus={onFocus}
      className={cn(
        'grid h-10 grid-cols-[minmax(0,10rem)_1fr_3rem] items-center gap-4 text-sm',
        hasMissingColumn
          ? 'sm:grid-cols-[minmax(0,16rem)_1fr_8rem_3rem]'
          : 'sm:grid-cols-[minmax(0,16rem)_1fr_3rem]',
        // Inset, so that the folding container does not clip it
        'rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-text/30 focus-visible:ring-inset'
      )}
    >
      <span className="flex min-w-0 items-baseline gap-2">
        <span className="truncate text-text">{localeName}</span>
        <span dir="ltr" className="shrink-0 font-mono text-xs text-neutral">
          {locale}
        </span>
        {tag && (
          <span className="shrink-0 text-xs text-neutral max-sm:hidden">
            {tag}
          </span>
        )}
      </span>
      <span
        ref={trackRef}
        className="h-1.5 overflow-hidden rounded-full bg-neutral/15"
      >
        <span
          className="block h-full rounded-full bg-text/70 transition-[width] duration-1200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
          style={{ width: hasBecomeVisible ? completion : 0 }}
        />
      </span>
      {hasMissingColumn && (
        <span className="truncate text-end text-xs text-warning tabular-nums max-sm:hidden">
          {missing}
        </span>
      )}
      <span
        className={cn(
          'text-end tabular-nums',
          completionRate > 0 ? 'font-medium text-text' : 'text-neutral'
        )}
      >
        <AnimatedNumber value={completionRate} format={COMPLETION_FORMAT} />
      </span>
    </li>
  );
};
