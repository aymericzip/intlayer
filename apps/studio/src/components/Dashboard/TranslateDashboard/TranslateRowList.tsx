import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  type FC,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Skeleton } from '#components/Skeleton';

/** Height of a row before its measurement, in pixels. */
const ESTIMATED_ROW_HEIGHT = 140;

/** Rows rendered beyond each edge of the viewport. */
const OVERSCAN = 4;

export type TranslateRowListHandle = {
  scrollToTop: (behavior?: 'auto' | 'smooth') => void;
};

type TranslateRowListProps = {
  ref?: Ref<TranslateRowListHandle>;
  rowCount: number;
  renderRow: (index: number) => ReactNode;
  /** First row in view on mount. */
  initialIndex: number;
  /** Called with the first row in view when it changes. */
  onStartIndexChange: (index: number) => void;
  /** Called when the last row is rendered, again after each loaded page. */
  onEndReached: () => void;
  onScroll: (scrollElement: HTMLElement) => void;
  isFetchingNextPage: boolean;
};

/** Scrolled list of rows of any height, which only mounts the ones in view. */
export const TranslateRowList: FC<TranslateRowListProps> = ({
  ref,
  rowCount,
  renderRow,
  initialIndex,
  onStartIndexChange,
  onEndReached,
  onScroll,
  isFetchingNextPage,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [firstIndex] = useState(() => Math.min(initialIndex, rowCount - 1));

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ESTIMATED_ROW_HEIGHT,
    initialOffset: firstIndex * ESTIMATED_ROW_HEIGHT,
    overscan: OVERSCAN,
  });

  const virtualRows = virtualizer.getVirtualItems();
  const startIndex = virtualizer.range?.startIndex;
  const isEndRendered = virtualRows.at(-1)?.index === rowCount - 1;

  useImperativeHandle(
    ref,
    () => ({
      scrollToTop: (behavior = 'auto') =>
        virtualizer.scrollToOffset(0, { behavior }),
    }),
    [virtualizer]
  );

  useLayoutEffect(() => {
    // The offset of the row is only exact once the rows above are measured
    if (firstIndex > 0)
      virtualizer.scrollToIndex(firstIndex, { align: 'start' });
  }, [virtualizer, firstIndex]);

  useEffect(() => {
    if (startIndex !== undefined) onStartIndexChange(startIndex);
    // oxlint-disable-next-line react/exhaustive-deps -- Only a new row in view matters
  }, [startIndex]);

  useEffect(() => {
    if (isEndRendered && !isFetchingNextPage) onEndReached();
    // oxlint-disable-next-line react/exhaustive-deps -- An inline callback must not load a page
  }, [isEndRendered, isFetchingNextPage, rowCount]);

  return (
    // Out of the flow, so the rows never stretch the page instead of scrolling
    <div className="relative min-h-0 w-full flex-1">
      <ScrollFade
        ref={scrollRef}
        orientation="both"
        className="absolute inset-0"
        onScroll={(event) => onScroll(event.currentTarget)}
      >
        <div
          className="relative w-full"
          style={{ height: virtualizer.getTotalSize() }}
        >
          <div
            className="absolute inset-x-0 top-0"
            style={{ transform: `translateY(${virtualRows[0]?.start ?? 0}px)` }}
          >
            {virtualRows.map(({ key, index }) => (
              <div
                key={key}
                ref={virtualizer.measureElement}
                data-index={index}
                className="flow-root"
              >
                {renderRow(index)}
              </div>
            ))}
          </div>
        </div>

        {isFetchingNextPage ? (
          <div className="flex flex-col gap-4 overflow-hidden px-4 py-6 md:px-10">
            {[...Array(2)].map((_, index) => (
              <div
                // oxlint-disable-next-line react/no-array-index-key -- Skeletons are static and don't change order
                key={index}
                className="flex flex-col gap-4 border-b border-card/50 py-6"
              >
                <Skeleton className="h-4 w-64" />
                <div className="flex w-full gap-2">
                  <Skeleton className="h-32 flex-1 rounded-lg" />
                  <Skeleton className="h-32 flex-1 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-4" />
        )}
      </ScrollFade>
    </div>
  );
};
