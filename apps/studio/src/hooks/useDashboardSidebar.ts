import { playSound } from '@intlayer/design-system/utils';
import { useCallback, useSyncExternalStore } from 'react';

type DashboardSidebarState = {
  isCollapsed: boolean;
};

/** Stable server snapshot, so `useSyncExternalStore` does not loop. */
const INITIAL_STATE: DashboardSidebarState = { isCollapsed: false };

class DashboardSidebarStore {
  private listeners = new Set<() => void>();
  private state: DashboardSidebarState = INITIAL_STATE;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.state;

  getServerSnapshot = () => INITIAL_STATE;

  setCollapsed = (isCollapsed: boolean) => {
    if (isCollapsed === this.state.isCollapsed) return;

    this.state = { isCollapsed };
    this.listeners.forEach((listener) => {
      listener();
    });
  };

  toggle = () => {
    this.setCollapsed(!this.state.isCollapsed);
  };
}

const dashboardSidebarStore = new DashboardSidebarStore();

/**
 * Collapsed state of the dashboard sidebar, shared by the sidebar and the
 * navbar so the header segment can collapse with it.
 */
export const useDashboardSidebar = () => {
  const { isCollapsed } = useSyncExternalStore(
    dashboardSidebarStore.subscribe,
    dashboardSidebarStore.getSnapshot,
    dashboardSidebarStore.getServerSnapshot
  );

  const toggle = useCallback(() => {
    dashboardSidebarStore.toggle();
    playSound(
      dashboardSidebarStore.getSnapshot().isCollapsed ? 'close' : 'open'
    );
  }, []);

  return { isCollapsed, toggle };
};
