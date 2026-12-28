import { usePersistedStore } from '@intlayer/design-system/hooks';
import {
  COLLAPSED_SIDEBAR_WIDTH,
  DEFAULT_SIDEBAR_WIDTH,
  parseSidebarWidth,
} from '#utils/sidebarWidth';
import { useDashboardSidebar } from './useDashboardSidebar';

const SIDEBAR_WIDTH_STORAGE_KEY = 'dashboard-sidebar-width';

/**
 * Width of the dashboard sidebar, remembered on the device. Changes on every
 * move while resizing: read it in small components only.
 */
export const useDashboardSidebarWidth = () => {
  const { isCollapsed } = useDashboardSidebar();
  const [storedWidth, setWidth] = usePersistedStore<number>(
    SIDEBAR_WIDTH_STORAGE_KEY,
    DEFAULT_SIDEBAR_WIDTH
  );

  return {
    width: isCollapsed
      ? COLLAPSED_SIDEBAR_WIDTH
      : parseSidebarWidth(storedWidth),
    setWidth,
  };
};
