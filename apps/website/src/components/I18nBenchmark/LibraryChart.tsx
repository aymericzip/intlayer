import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Checkbox } from '@intlayer/design-system/input';
import { cn } from '@intlayer/design-system/utils';
import { type CSSProperties, type FC, useId } from 'react';
import { getRowsMaximum, type LibraryRow } from './benchmarkUtils';
import { type ChartItem, isMainIntlayerLib } from './constants';
import { LibLogo } from './LibLogo';

export type LibraryChartLayout = 'rows' | 'columns';

type LibraryChartProps = {
  /** Sorted rows; the position of each one follows its index. */
  rows: LibraryRow[];
  unit: string;
  formatNumber: (value: number) => string;
  onToggle: (libraryId: string) => void;
  layout: LibraryChartLayout;
};

const ROW_HEIGHT_REM = 1.75;
/** The parts of `@scope/name`: a long name then breaks after its scope. */
const NAME_PART_PATTERN = /[^/]+\/?/g;
/** Keeps the smallest values visible. */
const MINIMUM_BAR_PERCENT = 0.6;

type LibraryEntryProps = Omit<LibraryChartProps, 'rows' | 'layout'> & {
  row: LibraryRow;
  maximum: number;
  style: CSSProperties;
};

const getBars = ({
  row: { isVisible, current, previous },
  maximum,
  unit,
  formatNumber,
}: Pick<LibraryEntryProps, 'row' | 'maximum' | 'unit' | 'formatNumber'>) => {
  const items = isVisible && current ? [...previous, current] : [];

  const getPercent = ({ value }: ChartItem): number =>
    maximum > 0
      ? Math.max(MINIMUM_BAR_PERCENT, (value / maximum) * 100)
      : MINIMUM_BAR_PERCENT;

  const getTitle = ({ version, value, min, max }: ChartItem): string => {
    const range =
      min === max ? '' : ` (${formatNumber(min)} – ${formatNumber(max)})`;

    return `${version ? `v${version}: ` : ''}${formatNumber(value)} ${unit}${range}`;
  };

  return {
    bars: items.map((item) => ({
      key: item.version ?? 'current',
      percent: getPercent(item),
      title: getTitle(item),
      color: item.color,
      isCurrent: item === current,
    })),
    valueLabel:
      isVisible && current ? (
        <>
          <AnimatedNumber value={current.value} format={formatNumber} /> {unit}
        </>
      ) : (
        '–'
      ),
  };
};

/** Hides its library; takes the color of its bar. */
const LibraryCheckbox: FC<{
  id: string;
  row: LibraryRow;
  onToggle: (libraryId: string) => void;
}> = ({ id, row: { library, isVisible, current }, onToggle }) => (
  <Checkbox
    id={id}
    name={library.id}
    size="sm"
    color="text"
    aria-label={library.name}
    checked={isVisible}
    onChange={() => onToggle(library.id)}
    className="shrink-0"
    style={
      isVisible && current
        ? { backgroundColor: current.color, borderColor: current.color }
        : undefined
    }
  />
);

const LibraryRowEntry: FC<LibraryEntryProps> = ({
  row,
  style,
  onToggle,
  ...barOptions
}) => {
  const checkboxId = useId();
  const { library, isVisible } = row;
  const { bars, valueLabel } = getBars({ row, ...barOptions });

  return (
    <li
      style={style}
      className={cn(
        'absolute inset-x-0 transition-[top] duration-300 motion-reduce:transition-none',
        isMainIntlayerLib(library.id) ? 'font-semibold' : 'font-normal'
      )}
    >
      <label
        htmlFor={checkboxId}
        className="grid h-7 cursor-pointer grid-cols-[1rem_8.5rem_minmax(0,1fr)_4.5rem] items-center gap-2.5 text-xs sm:grid-cols-[1rem_11.5rem_minmax(0,1fr)_4.5rem] sm:text-sm"
      >
        <LibraryCheckbox id={checkboxId} row={row} onToggle={onToggle} />
        <span
          className={cn(
            'flex min-w-0 items-center gap-2',
            !isVisible && 'opacity-50'
          )}
        >
          <LibLogo id={library.id} />
          <span className="truncate" title={library.name}>
            <bdi className={cn(!isVisible && 'line-through')}>
              {library.name}
            </bdi>
          </span>
        </span>
        <span className="flex h-4 flex-col gap-px">
          {bars.map(({ key, percent, title, color, isCurrent }) => (
            <span
              key={key}
              title={title}
              className={cn(
                'min-h-0 flex-1 rounded-e-sm transition-[width] duration-300 motion-reduce:transition-none',
                !isCurrent && 'opacity-40'
              )}
              style={{ width: `${percent}%`, backgroundColor: color }}
            />
          ))}
        </span>
        <span className="text-end whitespace-nowrap tabular-nums">
          {isVisible && <bdi dir="ltr">{valueLabel}</bdi>}
        </span>
      </label>
    </li>
  );
};

const LibraryColumnEntry: FC<LibraryEntryProps> = ({
  row,
  style,
  onToggle,
  ...barOptions
}) => {
  const checkboxId = useId();
  const { library, isVisible } = row;
  const { bars, valueLabel } = getBars({ row, ...barOptions });
  const highestPercent = Math.max(0, ...bars.map(({ percent }) => percent));

  return (
    <li
      style={style}
      className={cn(
        'absolute inset-y-0 transition-[inset-inline-start] duration-300 motion-reduce:transition-none',
        isMainIntlayerLib(library.id) ? 'font-semibold' : 'font-normal'
      )}
    >
      <label
        htmlFor={checkboxId}
        className="flex h-full cursor-pointer flex-col items-center text-center text-xs"
      >
        <span className="flex w-full flex-1 justify-center border-b pt-6">
          <span className="relative flex h-full w-3/5 max-w-14 items-end gap-0.5">
            {bars.map(({ key, percent, title, color, isCurrent }) => (
              <span
                key={key}
                title={title}
                className={cn(
                  'flex-1 rounded-t-md transition-[height] duration-300 motion-reduce:transition-none',
                  !isCurrent && 'opacity-40'
                )}
                style={{ height: `${percent}%`, backgroundColor: color }}
              />
            ))}
            {isVisible && (
              <span
                className="absolute inset-x-1/2 flex justify-center pb-1 text-sm whitespace-nowrap tabular-nums transition-[bottom] duration-300 motion-reduce:transition-none"
                style={{ bottom: `${highestPercent}%` }}
              >
                <bdi dir="ltr">{valueLabel}</bdi>
              </span>
            )}
          </span>
        </span>
        <span className="flex items-center gap-1.5 pt-3 pb-1.5">
          <LibraryCheckbox id={checkboxId} row={row} onToggle={onToggle} />
          <LibLogo id={library.id} className={cn(!isVisible && 'opacity-50')} />
        </span>
        <bdi
          dir="ltr"
          className={cn(
            'h-9 w-full px-1 leading-tight wrap-break-word',
            !isVisible && 'line-through opacity-50'
          )}
        >
          {library.name.match(NAME_PART_PATTERN)?.map((namePart) => (
            <span key={namePart} className="inline-block max-w-full">
              {namePart}
            </span>
          ))}
        </bdi>
      </label>
    </li>
  );
};

/**
 * One bar per library with the checkbox that hides it. Entries are placed
 * absolutely, so they slide to their new rank when the order changes.
 */
export const LibraryChart: FC<LibraryChartProps> = ({
  rows,
  layout,
  ...entryOptions
}) => {
  const maximum = getRowsMaximum(rows);
  const rankByLibraryId = new Map(
    rows.map(({ library }, index) => [library.id, index])
  );
  // A stable DOM order keeps the CSS transitions and the keyboard focus.
  const stableRows = [...rows].sort((rowA, rowB) =>
    rowA.library.id.localeCompare(rowB.library.id)
  );

  if (layout === 'columns') {
    const columnPercent = 100 / Math.max(1, rows.length);

    return (
      <div className="overflow-x-auto">
        <ul
          className="relative h-80"
          style={{ minWidth: `${rows.length * 5.25}rem` }}
        >
          {stableRows.map((row) => (
            <LibraryColumnEntry
              key={row.library.id}
              row={row}
              maximum={maximum}
              style={{
                width: `${columnPercent}%`,
                insetInlineStart: `${(rankByLibraryId.get(row.library.id) ?? 0) * columnPercent}%`,
              }}
              {...entryOptions}
            />
          ))}
        </ul>
      </div>
    );
  }

  return (
    <ul
      className="relative"
      style={{ height: `${rows.length * ROW_HEIGHT_REM}rem` }}
    >
      {stableRows.map((row) => (
        <LibraryRowEntry
          key={row.library.id}
          row={row}
          maximum={maximum}
          style={{
            top: `${(rankByLibraryId.get(row.library.id) ?? 0) * ROW_HEIGHT_REM}rem`,
          }}
          {...entryOptions}
        />
      ))}
    </ul>
  );
};
