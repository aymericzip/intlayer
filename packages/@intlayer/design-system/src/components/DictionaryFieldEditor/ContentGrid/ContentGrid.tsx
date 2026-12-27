'use client';

import { Button } from '@components/Button';
import { ChevronRight, Lock, WandSparkles, X } from '@components/Icons';
import { useLocaleSwitcherContent } from '@components/LocaleSwitcherContentDropDown';
import { Select } from '@components/Select';
import { Tag } from '@components/Tag';
import { useFocusUnmergedDictionary } from '@editor/index';
import { getSortableListProps, useSortable } from '@hooks/useSortable';
import { useTableAnimation } from '@hooks/useTableAnimation';
import { getLocaleName } from '@intlayer/core/localization';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import * as NodeTypes from '@intlayer/types/nodeType';
import { cn } from '@utils/cn';
import {
  type FC,
  type FocusEvent,
  type KeyboardEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { KeyPathBreadcrumb } from '../KeyPathBreadcrumb';
import { canMoveContentNode } from '../moveContentNode';
import { useContentNodeMove } from '../useContentNodeMove';
import { type CellStatusFilter, countStatuses } from './cellStatus';
import { ContentGridCell } from './ContentGridCell';
import { useContentGrid } from './ContentGridContext';
import {
  ContentGridAddLine,
  ContentGridRow,
  getIndentStyle,
  IndentGuides,
  PATH_COLUMN_CLASS_NAME,
} from './ContentGridRow';
import { type ContentRow, SHARED_CELL_KEY } from './flattenContentRows';
import { FocusPane } from './FocusPane';
import {
  buildDisplayItems,
  findNextMissingCell,
  formatFieldLabel,
  type GridCellPosition,
  getAddKind,
  getIsRowMovable,
  getVisibleRows,
  keyPathToPath,
  parseGridPosition,
  ROOT_LIST_ID,
} from './gridRows';
import { GridToolbar } from './GridToolbar';
import { ResizableFocusPane } from './ResizableFocusPane';
import { AI_HOVER_CLASS_NAME, AI_TEXT_CLASS_NAME } from './StatusDot';
import { TypeBadge } from './TypeBadge';
import { useFocusedCell } from './useFocusedCell';
import { useIsNarrowContainer } from './useIsNarrowContainer';

/** Group rows deeper than this start collapsed. */
const DEFAULT_EXPANDED_DEPTH = 1;

export type ContentGridProps = {
  dictionary: Dictionary;
  className?: string;
};

/** Moves the roving focus between grid cells with the arrow keys. */
const moveGridFocus = (gridElement: HTMLElement, event: KeyboardEvent) => {
  const target = event.target as HTMLElement;
  const position = target.dataset.gridPosition;
  if (!position) return;

  const { rowIndex, columnIndex } = parseGridPosition(position);
  const cells = Array.from(
    gridElement.querySelectorAll<HTMLElement>('[data-grid-position]')
  ).map((element) => {
    const { rowIndex: cellRow, columnIndex: cellColumn } = parseGridPosition(
      element.dataset.gridPosition
    );
    return { element, cellRow, cellColumn };
  });

  const isRightToLeft = getComputedStyle(gridElement).direction === 'rtl';
  const forwardKey = isRightToLeft ? 'ArrowLeft' : 'ArrowRight';
  const backwardKey = isRightToLeft ? 'ArrowRight' : 'ArrowLeft';

  let nextCell: (typeof cells)[number] | undefined;

  if (event.key === forwardKey || event.key === backwardKey) {
    const step = event.key === forwardKey ? 1 : -1;
    nextCell = cells.find(
      (cell) =>
        cell.cellRow === rowIndex && cell.cellColumn === columnIndex + step
    );
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const isDown = event.key === 'ArrowDown';
    const candidates = cells.filter((cell) =>
      isDown ? cell.cellRow > rowIndex : cell.cellRow < rowIndex
    );
    const nextRow = isDown
      ? Math.min(...candidates.map((cell) => cell.cellRow))
      : Math.max(...candidates.map((cell) => cell.cellRow));
    const rowCells = candidates.filter((cell) => cell.cellRow === nextRow);
    nextCell =
      rowCells.find((cell) => cell.cellColumn === columnIndex) ??
      rowCells[rowCells.length - 1];
  }

  if (nextCell) {
    event.preventDefault();
    nextCell.element.focus();
  }
};

/**
 * Spreadsheet view of a dictionary: rows are leaf paths, columns are locales.
 * Composed nodes (`md(t())`, `t(plural())`) become indented rows instead of
 * nested boxes; rich values open the focus pane beside the grid.
 */
export const ContentGrid: FC<ContentGridProps> = ({ className }) => {
  const model = useContentGrid();
  const {
    rows,
    rowsById,
    locales,
    sourceLocale,
    lockedLocales,
    statusContext,
    getStatus,
    getMissingTargets,
    translateCells,
    isTranslating,
  } = model;
  const content = useIntlayer('content-grid');
  const { locale: interfaceLocale } = useLocale();
  const { selectedLocales } = useLocaleSwitcherContent();
  const { containerRef, isNarrow } = useIsNarrowContainer();
  const gridRef = useRef<HTMLDivElement>(null);
  const animatedRef = useTableAnimation();

  const {
    focusedContent,
    setFocusedContentKeyPath: _setFocusedContentKeyPath,
  } = useFocusUnmergedDictionary();
  const [, startTransition] = useTransition();
  const setFocusedContentKeyPath = useCallback<
    typeof _setFocusedContentKeyPath
  >(
    (keyPath) => startTransition(() => _setFocusedContentKeyPath(keyPath)),
    [_setFocusedContentKeyPath]
  );

  const isMatchingDictionary =
    !focusedContent?.dictionaryKey ||
    focusedContent.dictionaryKey === model.dictionary.key;
  const focusedKeyPath = isMatchingDictionary
    ? focusedContent?.keyPath
    : undefined;

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CellStatusFilter>('all');
  const [toggledRowIds, setToggledRowIds] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [narrowLocale, setNarrowLocale] = useState<string>();
  const {
    focusedCell,
    openCell: openEditor,
    closeCell: closeEditor,
  } = useFocusedCell(rows, focusedKeyPath);

  const wideLocaleKeys = useMemo(() => {
    const visibleLocales = selectedLocales
      .map(String)
      .filter((locale) => locales.includes(locale));
    return visibleLocales.length > 0 ? visibleLocales : [sourceLocale];
  }, [selectedLocales, locales, sourceLocale]);

  const activeNarrowLocale =
    narrowLocale && locales.includes(narrowLocale)
      ? narrowLocale
      : (wideLocaleKeys.find((locale) => locale !== sourceLocale) ??
        wideLocaleKeys[0] ??
        sourceLocale);
  const localeKeys = isNarrow ? [activeNarrowLocale] : wideLocaleKeys;

  const collapsedRowIds = useMemo(
    () =>
      new Set(
        rows
          .filter(
            (row) =>
              row.kind === 'group' &&
              row.depth > DEFAULT_EXPANDED_DEPTH !== toggledRowIds.has(row.id)
          )
          .map((row) => row.id)
      ),
    [rows, toggledRowIds]
  );

  const visibleRows = useMemo(
    () =>
      getVisibleRows(rows, rowsById, {
        query,
        statusFilter,
        localeKeys,
        collapsedRowIds,
        getStatus,
        focusedKeyPath,
      }),
    [
      rows,
      rowsById,
      query,
      statusFilter,
      localeKeys,
      collapsedRowIds,
      getStatus,
      focusedKeyPath,
    ]
  );

  const hasFocusedKeyPath = (focusedKeyPath?.length ?? 0) > 0;
  const isFiltering =
    query.trim() !== '' || statusFilter !== 'all' || hasFocusedKeyPath;
  const topLevelRows = useMemo(
    () => rows.filter((row) => row.parentId === undefined),
    [rows]
  );
  const isRootObject = topLevelRows.every(
    (row) => Object.values(row.cells)[0]?.keyPath[0]?.type === NodeTypes.OBJECT
  );

  const displayItems = useMemo(
    () =>
      buildDisplayItems(visibleRows, {
        collapsedRowIds: isFiltering ? new Set() : collapsedRowIds,
        isRootObject: !isFiltering && isRootObject,
      }).filter(
        (item) =>
          (!isFiltering && model.isStructureEditable) || item.type === 'row'
      ),
    [
      visibleRows,
      collapsedRowIds,
      isFiltering,
      isRootObject,
      model.isStructureEditable,
    ]
  );

  const moveNode = useContentNodeMove(model.dictionary);

  /** Key path of a list that accepts fields or items. */
  const getListKeyPath = (listId: string): KeyPath[] | undefined => {
    if (listId === ROOT_LIST_ID) return isRootObject ? [] : undefined;

    const row = rowsById.get(listId);
    return row && getAddKind(row) ? row.rootKeyPath : undefined;
  };

  /** Keeps the moved groups open or closed, and opens the one receiving them. */
  const keepCollapsedRows = (
    sourceId: string,
    movedId: string,
    toListId: string
  ) => {
    const depthOffset =
      (rowsById.get(toListId)?.depth ?? -1) +
      1 -
      (rowsById.get(sourceId)?.depth ?? 0);

    setToggledRowIds((previous) => {
      const next = new Set(previous);
      const movedRows = rows.filter(
        ({ id }) =>
          id === sourceId ||
          id.startsWith(`${sourceId}.`) ||
          id.startsWith(`${sourceId}[`)
      );

      for (const { id } of movedRows) next.delete(id);
      for (const { id, depth, kind } of movedRows) {
        const isCollapsedByDefault =
          depth + depthOffset > DEFAULT_EXPANDED_DEPTH;
        if (
          kind === 'group' &&
          collapsedRowIds.has(id) !== isCollapsedByDefault
        ) {
          next.add(`${movedId}${id.slice(sourceId.length)}`);
        }
      }

      if (collapsedRowIds.has(toListId)) {
        if (next.has(toListId)) next.delete(toListId);
        else next.add(toListId);
      }

      return next;
    });
  };

  const { sortableRef } = useSortable({
    isTree: true,
    canMove: ({ itemId, toListId }) => {
      const sourceKeyPath = rowsById.get(itemId)?.rootKeyPath;
      const parentKeyPath = getListKeyPath(toListId);

      return (
        sourceKeyPath !== undefined &&
        parentKeyPath !== undefined &&
        canMoveContentNode(sourceKeyPath, parentKeyPath)
      );
    },
    onMove: ({ itemId, toListId, index }) => {
      const sourceKeyPath = rowsById.get(itemId)?.rootKeyPath;
      const parentKeyPath = getListKeyPath(toListId);
      if (!sourceKeyPath || !parentKeyPath) return undefined;

      const movedKeyPath = moveNode({ sourceKeyPath, parentKeyPath, index });
      if (!movedKeyPath) return undefined;

      const movedId = keyPathToPath(movedKeyPath);
      keepCollapsedRows(itemId, movedId, toListId);

      return movedId;
    },
  });
  /** Reordering is off while filtering: hidden siblings would be skipped. */
  const getIsRowReorderable = (row: ContentRow) =>
    model.isStructureEditable && !isFiltering && getIsRowMovable(row, rowsById);

  const gridBodyRef = useCallback(
    (element: HTMLDivElement | null) => {
      animatedRef.current = element;
      sortableRef(element);
    },
    [animatedRef, sortableRef]
  );

  const rootKeys = useMemo(
    () => topLevelRows.map((row) => row.label),
    [topLevelRows]
  );

  const statusCounts = useMemo(
    () => countStatuses(rows, localeKeys, statusContext),
    [rows, localeKeys, statusContext]
  );

  const toggleCollapse = useCallback(
    (rowId: string) =>
      setToggledRowIds((previous) => {
        const next = new Set(previous);
        if (next.has(rowId)) next.delete(rowId);
        else next.add(rowId);
        return next;
      }),
    []
  );

  const focusCellElement = (position: GridCellPosition) => {
    const rowIndex = displayItems.findIndex(
      (item) => item.type === 'row' && item.row.id === position.rowId
    );
    const row = rowsById.get(position.rowId);
    const columnIndex = row?.isLocalized
      ? localeKeys.indexOf(position.cellKey)
      : 0;

    gridRef.current
      ?.querySelector<HTMLElement>(
        `[data-grid-position="${rowIndex}:${columnIndex}"]`
      )
      ?.focus();
  };

  const jumpToMissing = () => {
    const activeElement = document.activeElement as HTMLElement | null;
    const activePosition = activeElement?.dataset.gridPosition;
    let from: GridCellPosition | undefined;

    if (activePosition) {
      const { rowIndex, columnIndex } = parseGridPosition(activePosition);
      const item = displayItems[rowIndex];
      if (item?.type === 'row') {
        from = {
          rowId: item.row.id,
          cellKey: item.row.isLocalized
            ? (localeKeys[columnIndex] ?? SHARED_CELL_KEY)
            : SHARED_CELL_KEY,
        };
      }
    }

    const next = findNextMissingCell(visibleRows, localeKeys, getStatus, from);
    if (next) focusCellElement(next);
  };

  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (gridRef.current) moveGridFocus(gridRef.current, event);
  };

  /**
   * Tabbing into the grid lands on its first cell (roving focus entry). Focus
   * coming from inside stays on the grid, so Shift+Tab can leave it.
   */
  const handleGridFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.currentTarget.contains(event.relatedTarget)) return;

    event.currentTarget
      .querySelector<HTMLElement>('[data-grid-position]')
      ?.focus();
  };

  const focusedRow = focusedCell ? rowsById.get(focusedCell.rowId) : undefined;
  // Capped, so a long text never pushes the next locales out of sight
  const gridTemplateColumns = `minmax(14rem, 20rem) repeat(${localeKeys.length}, minmax(14rem, 28rem))`;

  const renderLocaleHeader = (locale: string) => {
    const columnTargets = getMissingTargets([locale]);
    const isLocked = lockedLocales.has(locale);

    return (
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role, jsx-a11y/interactive-supports-focus -- ARIA grid built on CSS grid; focus is roving on gridcells
      <div
        key={locale}
        role="columnheader"
        className={cn(
          'flex max-w-xl items-center gap-1.5 px-3 py-2.5 text-xs',
          isLocked && 'opacity-60'
        )}
        title={isLocked ? content.lockedTooltip.value : undefined}
      >
        <span className="font-mono font-semibold" dir="ltr">
          {locale.toUpperCase()}
        </span>
        <span className="truncate text-neutral">
          {getLocaleName(locale as LocalesValues, interfaceLocale)}
        </span>
        {locale === sourceLocale && (
          <Tag color="neutral" size="xs" className="px-1.5 text-[10px]">
            {content.sourceLocale}
          </Tag>
        )}
        {isLocked && <Lock className="size-3 shrink-0 text-neutral" />}
        {columnTargets.length > 0 && (
          <Button
            label={`${content.translateColumn.value} (${locale.toUpperCase()})`}
            title={content.translateColumn.value}
            Icon={WandSparkles}
            iconClassName="size-4"
            variant="none"
            color="custom"
            size="custom"
            roundedSize="sm"
            disabled={isTranslating}
            onClick={() => translateCells(columnTargets)}
            className={cn(
              'ms-auto p-1',
              AI_HOVER_CLASS_NAME,
              AI_TEXT_CLASS_NAME
            )}
          />
        )}
      </div>
    );
  };

  const renderNarrowRow = (row: ContentRow, rowIndex: number) => {
    const isGroup = row.kind === 'group';
    const isCollapsed = collapsedRowIds.has(row.id) && !isFiltering;
    const cellKey = row.isLocalized ? activeNarrowLocale : SHARED_CELL_KEY;

    return (
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role, jsx-a11y/interactive-supports-focus -- ARIA grid built on CSS grid; focus is roving on gridcells
      <div
        key={row.id}
        role="row"
        className="relative flex flex-col gap-2 border-b border-neutral/10 py-3"
        style={getIndentStyle(row.depth)}
      >
        <IndentGuides depth={row.depth} />
        <div className="flex min-w-0 items-center gap-1.5 pe-2">
          {isGroup && (
            <Button
              label={content.toggleCollapse(isCollapsed).value}
              Icon={ChevronRight}
              iconClassName={cn(
                'size-3.5 transition-transform',
                !isCollapsed && 'rotate-90'
              )}
              variant="none"
              color="neutral"
              size="custom"
              className="hover:text-text"
              onClick={() => toggleCollapse(row.id)}
            />
          )}
          <button
            type="button"
            dir="ltr"
            title={row.id}
            onClick={() => openEditor(row.id, cellKey)}
            className={cn(
              'min-w-0 cursor-pointer text-start text-sm wrap-break-word [font-variant-ligatures:none] hover:underline',
              isGroup && 'font-semibold'
            )}
          >
            {formatFieldLabel(NodeTypes.unescapeFieldKey(row.label))}
          </button>
          <TypeBadge row={row} />
        </div>
        {!isGroup && row.cells[cellKey] && (
          <ContentGridCell
            row={row}
            cellKey={cellKey}
            position={`${rowIndex}:0`}
            onOpenEditor={openEditor}
          />
        )}
      </div>
    );
  };

  const emptyState = (
    <p className="p-6 text-center text-sm text-neutral">{content.noResults}</p>
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        'flex h-full min-h-0 w-full min-w-0 flex-col gap-4',
        className
      )}
    >
      {!(isNarrow && focusedRow) && (
        <div className="flex shrink-0 flex-col gap-3">
          {/* The focused field filters the grid: say so, and offer the way out */}
          {hasFocusedKeyPath && (
            <div className="flex flex-wrap items-center gap-2">
              <KeyPathBreadcrumb
                dictionaryKey={model.dictionary.key}
                keyPath={focusedKeyPath ?? []}
                onClickKeyPath={setFocusedContentKeyPath}
              />
              <Button
                label={content.showAllFields.value}
                variant="hoverable"
                color="neutral"
                size="sm"
                Icon={X}
                onClick={() => setFocusedContentKeyPath([])}
              >
                {content.showAllFields}
              </Button>
            </div>
          )}
          <GridToolbar
            query={query}
            onQueryChange={setQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            statusCounts={statusCounts}
            localeKeys={localeKeys}
            onJumpToMissing={jumpToMissing}
            isNarrow={isNarrow}
          />
        </div>
      )}

      {isNarrow ? (
        focusedRow && focusedCell ? (
          <FocusPane
            row={focusedRow}
            cellKey={focusedCell.cellKey}
            isNarrow
            onClose={closeEditor}
          />
        ) : (
          <>
            <Select value={activeNarrowLocale} onValueChange={setNarrowLocale}>
              <Select.Trigger aria-label={content.locale.value}>
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                {locales.map((locale) => (
                  <Select.Item key={locale} value={locale}>
                    <span className="flex items-center gap-1.5">
                      {getLocaleName(locale as LocalesValues, interfaceLocale)}
                      {lockedLocales.has(locale) && (
                        <Lock className="size-3 text-neutral" />
                      )}
                    </span>
                  </Select.Item>
                ))}
              </Select.Content>
            </Select>
            {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- roving-focus list grid */}
            <div
              ref={gridRef}
              role="grid"
              tabIndex={0}
              aria-label={model.dictionary.key}
              onKeyDown={handleGridKeyDown}
              onFocus={handleGridFocus}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto"
            >
              {displayItems.length === 0
                ? emptyState
                : displayItems.map((item, itemIndex) =>
                    item.type === 'row' ? (
                      renderNarrowRow(item.row, itemIndex)
                    ) : (
                      <ContentGridAddLine
                        key={`add-${item.addLine.parentRow?.id ?? 'root'}`}
                        addLine={item.addLine}
                        rootKeys={rootKeys}
                      />
                    )
                  )}
            </div>
          </>
        )
      ) : (
        <div className="flex min-h-0 flex-1">
          {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- spreadsheet grid with inline editors */}
          <div
            ref={gridRef}
            role="grid"
            tabIndex={0}
            aria-label={model.dictionary.key}
            aria-colcount={localeKeys.length + 1}
            onKeyDown={handleGridKeyDown}
            onFocus={handleGridFocus}
            className="min-h-0 min-w-0 flex-1 overflow-auto"
          >
            <div
              ref={gridBodyRef}
              {...getSortableListProps(ROOT_LIST_ID)}
              className="relative flex w-full min-w-min flex-col"
            >
              {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role, jsx-a11y/interactive-supports-focus -- ARIA grid built on CSS grid; focus is roving on gridcells */}
              <div
                role="row"
                className="sticky top-0 z-20 grid min-w-full border-b border-neutral/10 bg-[var(--grid-surface,var(--color-background))]"
                style={{ gridTemplateColumns }}
              >
                {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role, jsx-a11y/interactive-supports-focus -- ARIA grid built on CSS grid; focus is roving on gridcells */}
                <div
                  role="columnheader"
                  className={cn(
                    PATH_COLUMN_CLASS_NAME,
                    'z-30 items-center ps-4 text-xs text-neutral'
                  )}
                >
                  {content.fieldColumn}
                </div>
                {localeKeys.map(renderLocaleHeader)}
              </div>

              {displayItems.length === 0
                ? emptyState
                : displayItems.map((item, itemIndex) =>
                    item.type === 'row' ? (
                      <ContentGridRow
                        key={item.row.id}
                        row={item.row}
                        localeKeys={localeKeys}
                        rowIndex={itemIndex}
                        gridTemplateColumns={gridTemplateColumns}
                        isCollapsed={
                          collapsedRowIds.has(item.row.id) && !isFiltering
                        }
                        isFocused={focusedCell?.rowId === item.row.id}
                        onToggleCollapse={toggleCollapse}
                        onOpenEditor={openEditor}
                        isReorderable={getIsRowReorderable(item.row)}
                      />
                    ) : (
                      <ContentGridAddLine
                        key={`add-${item.addLine.parentRow?.id ?? 'root'}`}
                        addLine={item.addLine}
                        gridTemplateColumns={gridTemplateColumns}
                        rootKeys={rootKeys}
                      />
                    )
                  )}
            </div>
          </div>

          {focusedRow && focusedCell && (
            <ResizableFocusPane
              row={focusedRow}
              cellKey={focusedCell.cellKey}
              onClose={closeEditor}
            />
          )}
        </div>
      )}
    </div>
  );
};
