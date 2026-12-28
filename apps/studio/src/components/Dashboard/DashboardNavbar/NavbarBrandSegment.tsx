import { cn } from '@intlayer/design-system/utils';
import type { CSSProperties, FC, PropsWithChildren } from 'react';
import { useDashboardSidebar } from '#hooks/useDashboardSidebar';
import { useDashboardSidebarWidth } from '#hooks/useDashboardSidebarWidth';

/** Start of the navbar, as wide as the sidebar below it. */
export const NavbarBrandSegment: FC<PropsWithChildren> = ({ children }) => {
  const { isCollapsed, isResizing } = useDashboardSidebar();
  const { width } = useDashboardSidebarWidth();

  return (
    <div
      style={{ '--sidebar-width': `${width}px` } as CSSProperties}
      className={cn(
        'flex min-w-0 shrink-0 items-center gap-2 px-4 md:h-full md:w-(--sidebar-width) md:gap-3 md:border-e md:border-neutral/20',
        // Same transition as the sidebar, which follows the pointer on resize
        !isResizing && 'transition-[width] duration-200 ease-in-out',
        isCollapsed && 'md:justify-center md:px-0'
      )}
    >
      {children}
    </div>
  );
};
