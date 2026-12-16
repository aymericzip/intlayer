import { usePersistedStore } from '@intlayer/design-system/hooks';
import { useSessionScopeId } from '#hooks/useScopedSidebarEntries';
import {
  readSidebarOrders,
  type SavedSidebarOrders,
  type SidebarMoveResult,
  updateSidebarOrders,
} from '#utils/sidebarLayout';

const EMPTY_SCOPES: Record<string, SavedSidebarOrders> = {};

/** Persists sidebar moves within the current user, organization and project. */
export const useSidebarRootOrder = () => {
  const scopeId = useSessionScopeId();
  const [scopes, setScopes] = usePersistedStore(
    'intlayer:sidebar-root-order',
    EMPTY_SCOPES
  );
  const saveMove = (move: SidebarMoveResult) => {
    if (!scopeId) return;
    setScopes((previous) => ({
      ...previous,
      [scopeId]: {
        version: 2,
        orders: updateSidebarOrders(readSidebarOrders(previous[scopeId]), move),
      },
    }));
  };
  return {
    orders: readSidebarOrders(scopeId ? scopes[scopeId] : undefined),
    saveMove,
  };
};
