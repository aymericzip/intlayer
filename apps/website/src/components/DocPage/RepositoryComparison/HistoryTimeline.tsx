import { cn } from '@intlayer/design-system/utils';
import { type FC, type KeyboardEvent, type PointerEvent, useRef } from 'react';
import {
  getValueDomain,
  type MonthRange,
  moveRangeEdge,
  shiftRange,
  toPercent,
} from './historyData';
import { type DrawnLine, HistoryLines } from './HistoryLines';

const RANGE_EDGES = ['start', 'end'] as const;

const KEY_OFFSETS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  PageDown: -12,
  PageUp: 12,
};

type RangeEdge = keyof MonthRange;

type HistoryTimelineProps = {
  lines: DrawnLine[];
  length: number;
  range: MonthRange;
  isLogarithmic: boolean;
  isAnimated: boolean;
  onRangeChange: (range: MonthRange) => void;
  /** Accessible name of each handle. */
  edgeLabels: Record<RangeEdge, string>;
  getPositionLabel: (position: number) => string;
};

/** The whole history, with two handles choosing the charted months. */
export const HistoryTimeline: FC<HistoryTimelineProps> = ({
  lines,
  length,
  range,
  isLogarithmic,
  isAnimated,
  onRangeChange,
  edgeLabels,
  getPositionLabel,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerX: number; range: MonthRange } | null>(null);
  const lastPosition = length - 1;
  const fullRange: MonthRange = { start: 0, end: lastPosition };

  /** Pointer handlers moving one edge, or the whole range without `edge`. */
  const getDragHandlers = (edge?: RangeEdge) => {
    const endDrag = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      onRangeChange({
        start: Math.round(range.start),
        end: Math.round(range.end),
      });
    };

    return {
      onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { pointerX: event.clientX, range };
      },
      onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        const width = containerRef.current?.clientWidth;
        if (!drag || !width) return;

        const offset = ((event.clientX - drag.pointerX) / width) * lastPosition;
        onRangeChange(
          edge
            ? moveRangeEdge(drag.range, edge, drag.range[edge] + offset, length)
            : shiftRange(drag.range, offset, length)
        );
      },
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    };
  };

  const moveWithKey = (
    event: KeyboardEvent<HTMLDivElement>,
    edge: RangeEdge
  ) => {
    const offset = KEY_OFFSETS[event.key];
    if (offset === undefined) return;

    event.preventDefault();
    onRangeChange(moveRangeEdge(range, edge, range[edge] + offset, length));
  };

  const transitionClassName =
    isAnimated &&
    'transition-[left,right] duration-300 ease-out motion-reduce:transition-none';

  return (
    <div dir="ltr" className="px-2">
      <div ref={containerRef} className="relative h-11 touch-none select-none">
        <HistoryLines
          lines={lines}
          range={fullRange}
          domain={getValueDomain(lines, fullRange, isLogarithmic)}
          isLogarithmic={isLogarithmic}
          isThin
        />
        <div
          {...getDragHandlers()}
          className={cn(
            'absolute inset-y-0 cursor-grab bg-text/8 active:cursor-grabbing',
            transitionClassName
          )}
          style={{
            left: `${toPercent(range.start, 0, lastPosition)}%`,
            right: `${100 - toPercent(range.end, 0, lastPosition)}%`,
          }}
        />
        {RANGE_EDGES.map((edge) => (
          <div
            key={edge}
            role="slider"
            tabIndex={0}
            aria-label={edgeLabels[edge]}
            aria-valuemin={0}
            aria-valuemax={lastPosition}
            aria-valuenow={Math.round(range[edge])}
            aria-valuetext={getPositionLabel(Math.round(range[edge]))}
            {...getDragHandlers(edge)}
            onKeyDown={(event) => moveWithKey(event, edge)}
            className={cn(
              'group absolute inset-y-0 flex w-6 -translate-x-1/2 cursor-ew-resize items-center justify-center outline-none',
              transitionClassName
            )}
            style={{ left: `${toPercent(range[edge], 0, lastPosition)}%` }}
          >
            <span className="h-5.5 w-1.5 rounded-full bg-text ring-2 ring-background group-focus-visible:outline-2 group-focus-visible:outline-offset-3 group-focus-visible:outline-text/50" />
          </div>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="flex justify-between pt-1.5 text-xs text-muted-foreground tabular-nums"
      >
        {RANGE_EDGES.map((edge) => (
          <span key={edge} className="inline-block first-letter:uppercase">
            {getPositionLabel(Math.round(range[edge]))}
          </span>
        ))}
      </div>
    </div>
  );
};
