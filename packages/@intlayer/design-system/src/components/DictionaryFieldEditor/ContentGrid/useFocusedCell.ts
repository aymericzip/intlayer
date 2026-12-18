'use client';

import type { KeyPath } from '@intlayer/types/keyPath';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ContentRow } from './flattenContentRows';
import { findCellByKeyPath, type GridCellPosition } from './gridRows';

export type FocusedCellState = {
  /** Cell open in the focus pane. */
  focusedCell: GridCellPosition | undefined;
  openCell: (rowId: string, cellKey: string) => void;
  closeCell: () => void;
};

/**
 * Cell open in the focus pane. Follows the focused key path when it changes,
 * but not the rows: they are rebuilt on every edit, which must neither close
 * the pane nor move it away from the cell the user opened.
 */
export const useFocusedCell = (
  rows: ContentRow[],
  focusedKeyPath: KeyPath[] | undefined
): FocusedCellState => {
  const [focusedCell, setFocusedCell] = useState<GridCellPosition>();
  const previousKeyPathRef = useRef<KeyPath[] | undefined>(undefined);
  /** True while the focused key path has no matching row yet. */
  const isPendingRef = useRef(false);

  useEffect(() => {
    const hasKeyPathChanged = previousKeyPathRef.current !== focusedKeyPath;
    if (!hasKeyPathChanged && !isPendingRef.current) return;

    previousKeyPathRef.current = focusedKeyPath;

    const hasKeyPath = focusedKeyPath && focusedKeyPath.length > 0;
    const cell = hasKeyPath
      ? findCellByKeyPath(rows, focusedKeyPath)
      : undefined;

    isPendingRef.current = Boolean(hasKeyPath) && !cell;
    setFocusedCell(cell);
  }, [focusedKeyPath, rows]);

  const openCell = useCallback((rowId: string, cellKey: string) => {
    isPendingRef.current = false;
    setFocusedCell({ rowId, cellKey });
  }, []);

  const closeCell = useCallback(() => {
    isPendingRef.current = false;
    setFocusedCell(undefined);
  }, []);

  return { focusedCell, openCell, closeCell };
};
