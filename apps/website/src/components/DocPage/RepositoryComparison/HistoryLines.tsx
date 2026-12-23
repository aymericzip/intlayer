import { cn } from '@intlayer/design-system/utils';
import { type FC, useMemo } from 'react';
import {
  type ChartLine,
  getLinePath,
  getViewTransform,
  type MonthRange,
  type ValueDomain,
} from './historyData';

export type DrawnLine = ChartLine & { color: string; isHighlighted: boolean };

type HistoryLinesProps = {
  lines: DrawnLine[];
  range: MonthRange;
  domain: ValueDomain;
  isLogarithmic: boolean;
  isAnimated?: boolean;
  /** Fades every line but this one. */
  focusedName?: string | null;
  /** Thin lines, for the overview. */
  isThin?: boolean;
};

/**
 * The lines, stretched over the parent. The paths never change with the zoom:
 * only the group transform does, which CSS animates.
 */
export const HistoryLines: FC<HistoryLinesProps> = ({
  lines,
  range,
  domain,
  isLogarithmic,
  isAnimated = false,
  focusedName = null,
  isThin = false,
}) => {
  const paths = useMemo(
    () =>
      new Map(
        lines.map((line) => [line.name, getLinePath(line, isLogarithmic)])
      ),
    [lines, isLogarithmic]
  );

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-0 size-full overflow-visible"
    >
      <g
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        className={cn(
          isAnimated &&
            'transition-transform duration-300 ease-out motion-reduce:transition-none'
        )}
        style={{ transform: getViewTransform(range, domain) }}
      >
        {lines.map(({ name, color, isHighlighted }) => (
          <path
            key={name}
            d={paths.get(name)}
            vectorEffect="non-scaling-stroke"
            strokeWidth={isThin ? 1 : isHighlighted ? 2.75 : 2}
            className={cn(
              'transition-opacity duration-150',
              isThin && 'opacity-60',
              focusedName !== null && focusedName !== name && 'opacity-20'
            )}
            style={{ stroke: color }}
          />
        ))}
      </g>
    </svg>
  );
};
