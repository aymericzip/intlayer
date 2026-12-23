import { cn } from '@intlayer/design-system/utils';
import { WithResizer } from '@intlayer/design-system/with-resizer';
import { type FC, type PropsWithChildren, useState } from 'react';

/** Handle, then the checkbox and the logo of each row. */
const COLLAPSED_WIDTH_PX = 72;
/** Handle, then the whole rows. */
const FULL_WIDTH_PX = 264;

type HistoryLegendPanelProps = PropsWithChildren<{
  /** Accessible name of the resize handle. */
  label: string;
}>;

/**
 * Drawer holding the libraries. The rows keep their size: narrowing it covers
 * the values, then the names, and leaves the room to the chart. It starts
 * collapsed where the chart lacks space, until the reader resizes it.
 */
export const HistoryLegendPanel: FC<HistoryLegendPanelProps> = ({
  label,
  children,
}) => {
  const [isResized, setIsResized] = useState(false);

  return (
    <WithResizer
      initialWidth={FULL_WIDTH_PX}
      minWidth={COLLAPSED_WIDTH_PX}
      maxWidth={FULL_WIDTH_PX}
      handlePosition="left"
      isHandleVisible
      handleSize="sm"
      style={false}
      aria-label={label}
      onResizeStart={() => setIsResized(true)}
      className={cn(
        // Once opened, still leaves a readable chart on phones
        'max-w-[calc(100%-9.5rem)]',
        !isResized && '@max-xl:max-w-18'
      )}
    >
      <div className="w-63 ps-1.5">{children}</div>
    </WithResizer>
  );
};
