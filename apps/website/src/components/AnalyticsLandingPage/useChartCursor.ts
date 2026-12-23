import {
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  useState,
} from 'react';

type ChartCursorOptions = {
  pointCount: number;
  /** `edges` puts the first and last points on the sides, `bands` in columns. */
  layout: 'edges' | 'bands';
  label: string;
  getValueText: (index: number) => string;
};

type ChartCursor = {
  /** Point read by the visitor, `null` until they point at one. */
  cursorIndex: number | null;
  resetCursor: () => void;
  /** Spread on the element covering the chart. */
  cursorProps: HTMLAttributes<HTMLElement>;
};

/**
 * Reads a chart point by point, with the pointer or the arrow keys. Vertical
 * swipes still scroll the page.
 */
export const useChartCursor = ({
  pointCount,
  layout,
  label,
  getValueText,
}: ChartCursorOptions): ChartCursor => {
  const [storedIndex, setStoredIndex] = useState<number | null>(null);
  const lastIndex = pointCount - 1;
  const cursorIndex =
    storedIndex === null ? null : Math.min(storedIndex, lastIndex);
  const currentIndex = cursorIndex ?? lastIndex;

  const readPointer = (event: PointerEvent<HTMLElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - left) / Math.max(1, width);
    const index =
      layout === 'edges'
        ? Math.round(ratio * lastIndex)
        : Math.floor(ratio * pointCount);

    setStoredIndex(Math.min(lastIndex, Math.max(0, index)));
  };

  const readKey = (event: KeyboardEvent<HTMLElement>) => {
    const targets: Record<string, number> = {
      ArrowLeft: currentIndex - 1,
      ArrowDown: currentIndex - 1,
      ArrowRight: currentIndex + 1,
      ArrowUp: currentIndex + 1,
      Home: 0,
      End: lastIndex,
    };
    const target = targets[event.key];
    if (target === undefined) return;

    event.preventDefault();
    setStoredIndex(Math.min(lastIndex, Math.max(0, target)));
  };

  return {
    cursorIndex,
    resetCursor: () => setStoredIndex(null),
    cursorProps: {
      role: 'slider',
      tabIndex: 0,
      'aria-label': label,
      'aria-valuemin': 1,
      'aria-valuemax': pointCount,
      'aria-valuenow': currentIndex + 1,
      'aria-valuetext': getValueText(currentIndex),
      style: { touchAction: 'pan-y' },
      onPointerMove: readPointer,
      onPointerDown: readPointer,
      onKeyDown: readKey,
      onFocus: () => setStoredIndex(currentIndex),
    },
  };
};
