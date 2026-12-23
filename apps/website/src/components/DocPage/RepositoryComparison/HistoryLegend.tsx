import { Checkbox } from '@intlayer/design-system/input';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type ReactNode, useId } from 'react';
import { isIntlayerLib } from '~/components/I18nBenchmark/constants';
import { LibLogo } from '~/components/I18nBenchmark/LibLogo';
import type { LineReading } from './historyData';

const ROW_HEIGHT_REM = 2;

export type LegendEntry = LineReading & {
  name: string;
  label: string;
  libraryId: string;
  color: string;
  isVisible: boolean;
  /** `false` when no history could be loaded for it. */
  isAvailable: boolean;
};

type HistoryLegendProps = {
  /** Sorted entries; the position of each one follows its index. */
  entries: LegendEntry[];
  formatValue: (value: number) => string;
  unavailableLabel: ReactNode;
  onToggle: (name: string) => void;
  onFocusChange: (name: string | null) => void;
};

const HistoryLegendRow: FC<
  Omit<HistoryLegendProps, 'entries'> & { entry: LegendEntry; rank: number }
> = ({
  entry: {
    name,
    label,
    libraryId,
    color,
    isVisible,
    isAvailable,
    isPast,
    value,
  },
  rank,
  formatValue,
  unavailableLabel,
  onToggle,
  onFocusChange,
}) => {
  const checkboxId = useId();

  return (
    <li
      style={{ top: `${rank * ROW_HEIGHT_REM}rem` }}
      className={cn(
        'absolute inset-x-0 transition-[top] duration-300 motion-reduce:transition-none',
        isIntlayerLib(libraryId) ? 'font-semibold' : 'font-normal'
      )}
      onPointerEnter={() =>
        onFocusChange(isVisible && isAvailable ? name : null)
      }
      onPointerLeave={() => onFocusChange(null)}
    >
      <label
        htmlFor={checkboxId}
        title={name}
        className="flex h-8 cursor-pointer items-center gap-2.5 text-sm"
      >
        <Checkbox
          id={checkboxId}
          name={name}
          size="sm"
          color="text"
          aria-label={label}
          checked={isVisible}
          onChange={() => onToggle(name)}
          className="shrink-0"
          style={
            isVisible
              ? { backgroundColor: color, borderColor: color }
              : undefined
          }
        />
        <LibLogo id={libraryId} className={cn(!isVisible && 'opacity-50')} />
        <span className="min-w-0 flex-1 truncate">
          <bdi
            dir="ltr"
            className={cn(!isVisible && 'line-through opacity-50')}
          >
            {label}
          </bdi>
        </span>
        {isVisible && (
          <span
            className={cn(
              'whitespace-nowrap tabular-nums',
              (isPast || !isAvailable) && 'text-muted-foreground'
            )}
          >
            {isAvailable
              ? value === null
                ? '–'
                : formatValue(value)
              : unavailableLabel}
          </span>
        )}
      </label>
    </li>
  );
};

/** One checkbox per library, ranked by the value being read. */
export const HistoryLegend: FC<HistoryLegendProps> = ({
  entries,
  ...rowProps
}) => {
  const rankByName = new Map(entries.map(({ name }, index) => [name, index]));
  // A stable DOM order keeps the CSS transitions and the keyboard focus
  const stableEntries = [...entries].sort((entryA, entryB) =>
    entryA.name < entryB.name ? -1 : 1
  );

  return (
    <ul
      className="relative"
      style={{ height: `${entries.length * ROW_HEIGHT_REM}rem` }}
    >
      {stableEntries.map((entry) => (
        <HistoryLegendRow
          key={entry.name}
          entry={entry}
          rank={rankByName.get(entry.name) ?? 0}
          {...rowProps}
        />
      ))}
    </ul>
  );
};
