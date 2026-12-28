import { WithResizer } from '@intlayer/design-system/with-resizer';
import type { FC, PropsWithChildren } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDashboardSidebar } from '#hooks/useDashboardSidebar';
import { useDashboardSidebarWidth } from '#hooks/useDashboardSidebarWidth';
import {
  COLLAPSE_SIDEBAR_WIDTH,
  DEFAULT_SIDEBAR_WIDTH,
  MAX_SIDEBAR_WIDTH,
  MIN_SIDEBAR_WIDTH,
} from '#utils/sidebarWidth';

/**
 * Lets the user drag the edge of the sidebar, or collapse it by dragging it past
 * the minimum or double-clicking the edge. Holds the width itself, so the
 * sidebar does not render again on every move.
 */
export const SidebarResizer: FC<PropsWithChildren> = ({ children }) => {
  const { resizeSidebar } = useIntlayer('dashboard-sidebar');
  const { isCollapsed, setCollapsed, setResizing } = useDashboardSidebar();
  const { width, setWidth } = useDashboardSidebarWidth();

  return (
    <WithResizer
      initialWidth={DEFAULT_SIDEBAR_WIDTH}
      width={width}
      minWidth={MIN_SIDEBAR_WIDTH}
      collapseWidth={COLLAPSE_SIDEBAR_WIDTH}
      maxWidth={MAX_SIDEBAR_WIDTH}
      isOpen={!isCollapsed}
      onWidthChange={setWidth}
      onResizeStart={() => setResizing(true)}
      onResizeEnd={() => setResizing(false)}
      onCollapsedChange={setCollapsed}
      aria-label={resizeSidebar.value}
      style={false}
      // Also hidden by CSS: the server does not know the width of the screen
      className="z-40 max-md:hidden"
      // The menus and tooltips of the sidebar open over the page
      contentClassName="overflow-visible!"
      // Sits over the border, clear of the scrollbar
      handleClassName="-inset-e-1.5! w-2! transition-colors hover:bg-text/10 active:bg-text/20"
    >
      {children}
    </WithResizer>
  );
};
