import { playSound } from '@intlayer/design-system/utils';
import { useCallback, useSyncExternalStore } from 'react';

type DashboardSidebarState = {
  isCollapsed: boolean;
  /** The user is dragging the edge of the sidebar. */
  isResizing: boolean;
};

/** Stable server snapshot, so `useSyncExternalStore` does not loop. */
const INITIAL_STATE: DashboardSidebarState = {
  isCollapsed: false,
  isResizing: false,
};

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

    this.update({ isCollapsed });
  };

  setResizing = (isResizing: boolean) => {
    if (isResizing === this.state.isResizing) return;

    this.update({ isResizing });
  };

  private update = (nextState: Partial<DashboardSidebarState>) => {
    this.state = { ...this.state, ...nextState };
    this.listeners.forEach((listener) => {
      listener();
    });
  };
}

const dashboardSidebarStore = new DashboardSidebarStore();

/**
 * Collapsed state of the dashboard sidebar, shared by the sidebar and the
 * navbar so the header segment can collapse with it.
 */
export const useDashboardSidebar = () => {
  const { isCollapsed, isResizing } = useSyncExternalStore(
    dashboardSidebarStore.subscribe,
    dashboardSidebarStore.getSnapshot,
    dashboardSidebarStore.getServerSnapshot
  );

  const setCollapsed = useCallback((nextIsCollapsed: boolean) => {
    dashboardSidebarStore.setCollapsed(nextIsCollapsed);
    playSound(nextIsCollapsed ? 'close' : 'open');
  }, []);

  const toggle = useCallback(
    () => setCollapsed(!dashboardSidebarStore.getSnapshot().isCollapsed),
    [setCollapsed]
  );

  return {
    isCollapsed,
    isResizing,
    toggle,
    setCollapsed,
    setResizing: dashboardSidebarStore.setResizing,
  };
};
