import { cn } from '@intlayer/design-system/utils';
import type { ReactNode } from 'react';
import { useLocale } from 'react-intlayer';
import type { BoardRow } from './sampleAudience';

/** Rows shown on phones, besides the selected one. */
const PHONE_ROW_COUNT = 4;

type BoardRankingProps<Key extends string> = {
  rows: readonly BoardRow<Key>[];
  selectedKey?: Key;
  onSelect: (key: Key) => void;
  getLabel: (key: Key) => ReactNode;
  /** Sum of the rows left out, shown last. */
  remainder?: { label: ReactNode; value: number };
};

/** Ranked bars, each one a button that filters the board. */
export const BoardRanking = <Key extends string>({
  rows,
  selectedKey,
  onSelect,
  getLabel,
  remainder,
}: BoardRankingProps<Key>) => {
  const { locale } = useLocale();
  const numberFormat = new Intl.NumberFormat(locale);
  const highest = Math.max(1, ...rows.map(({ value }) => value));

  return (
    <ul className="-mx-2 flex flex-col">
      {rows.map(({ key, value }, index) => {
        const isSelected = selectedKey === key;
        const isDimmed = selectedKey !== undefined && !isSelected;

        return (
          <li
            key={key}
            className={cn(
              index >= PHONE_ROW_COUNT && !isSelected && 'max-md:hidden'
            )}
          >
            {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- named by its row label and value */}
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(key)}
              className={cn(
                'flex w-full cursor-pointer flex-col gap-1.5 rounded-lg px-2 py-1.5 text-start transition-opacity hover:bg-text/5 focus-visible:outline-2 focus-visible:outline-text',
                isDimmed && 'opacity-45 hover:opacity-100'
              )}
            >
              <span className="flex w-full items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate text-foreground">
                  {getLabel(key)}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {numberFormat.format(value)}
                </span>
              </span>
              <span className="h-1.5 w-full overflow-hidden rounded-full bg-text/8">
                <span
                  className="block h-full rounded-full bg-text transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  style={{ width: `${(value / highest) * 100}%` }}
                />
              </span>
            </button>
          </li>
        );
      })}
      {remainder && remainder.value > 0 && (
        <li className="flex justify-between gap-3 px-2 py-1.5 text-sm text-muted-foreground max-md:hidden">
          <span>{remainder.label}</span>
          <span className="tabular-nums">
            {numberFormat.format(remainder.value)}
          </span>
        </li>
      )}
    </ul>
  );
};
