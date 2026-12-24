import { usePersistedStore } from '@intlayer/design-system/hooks';
import { useCallback } from 'react';
import {
  DEFAULT_VIEW_MODE,
  parseViewMode,
  type ViewMode,
} from '#utils/viewMode';

export type { ViewMode };

/**
 * List / grid choice of a table, persisted in `localStorage` under
 * `storageKey`. SSR-safe: the server and the hydration render use
 * `defaultViewMode`.
 */
export const useViewMode = (
  storageKey: string,
  defaultViewMode: ViewMode = DEFAULT_VIEW_MODE
): [ViewMode, (viewMode: ViewMode) => void] => {
  const [storedValue, setStoredValue] = usePersistedStore<ViewMode>(
    storageKey,
    defaultViewMode
  );

  const setViewMode = useCallback(
    (viewMode: ViewMode) => setStoredValue(parseViewMode(viewMode)),
    [setStoredValue]
  );

  return [parseViewMode(storedValue), setViewMode];
};
