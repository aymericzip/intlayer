import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { useDictionaryAccess } from '@intlayer/design-system/dictionary-field-editor';
import { Blend, Plus, Trash2 } from '@intlayer/design-system/icons';
import { PopoverStatic } from '@intlayer/design-system/popover';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ColumnsPopover } from '#components/ColumnsPopover/ColumnsPopover';
import { FilterButton } from '#components/Filters/FilterButton';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { ViewModeToggle } from '#components/ViewMode/ViewModeToggle';
import { isPinnedColumn, useColumnOrder } from '#hooks/useColumnOrder';
import {
  DashboardRightPanelId,
  useDashboardRightPanel,
} from '#hooks/useDashboardRightPanel';
import type { ViewMode } from '#hooks/useViewMode';
import type { DataTableInstance } from '#utils/reactTable';
import {
  countDictionaryFilters,
  parseDictionaryFilters,
} from './dictionaryFilters';
import { DictionaryTransferButtons } from './DictionaryTransferButtons';
import { PushUnmergedDictionariesButton } from './PushUnmergedDictionariesButton';
import type { useDictionaryDashboard } from './useDictionaryDashboard';

interface DictionaryToolbarProps {
  /** Identifies the table, which shares the order of its columns. */
  tableId: string;
  dashboard: ReturnType<typeof useDictionaryDashboard>;
  table: DataTableInstance<Dictionary>;
  viewMode: ViewMode;
  onViewModeChange: (viewMode: ViewMode) => void;
}

export const DictionaryToolbar: FC<DictionaryToolbarProps> = ({
  tableId,
  dashboard,
  table,
  viewMode,
  onViewModeChange,
}) => {
  const content = useIntlayer('dictionary-list');
  const { params, setParams, state } = dashboard;
  const access = useDictionaryAccess();
  const { orderedColumnIds, onReorder } = useColumnOrder(
    tableId,
    table.getAllLeafColumns().map((column) => column.id)
  );
  // Same names as the headers of the table
  const columnLabels: Record<string, ReactNode> = {
    ...content.tableHeaders,
    variant: content.qualifierTypes.variant,
  };
  const hasDictionaryWritePermission = access.write === 'full';

  const { isOpen: checkIsOpen } = useDashboardRightPanel();
  const isEditorSidebarOpen = checkIsOpen(DashboardRightPanelId.VisualEditor);

  const selectedCount = Object.keys(state.rowSelection).length;

  const appliedFilterCount = countDictionaryFilters(
    parseDictionaryFilters(params, dashboard)
  );

  return (
    <ListToolbar
      search={{
        placeholder: content.searchPlaceholder.value,
        name: 'search',
        value: params.search,
        onChange: (event) => setParams({ search: event.target.value, page: 1 }),
      }}
      tools={
        <>
          <FilterButton
            appliedCount={appliedFilterCount}
            onClick={() => state.setIsFiltersModalOpen(true)}
          />
          <ColumnsPopover
            identifier="dictionary-columns"
            title={content.columnsButton.value}
            heading={content.visibleColumns}
            columns={orderedColumnIds.flatMap((columnId) => {
              const column = table.getColumn(columnId);

              return column?.getCanHide()
                ? [
                    {
                      id: columnId,
                      label: columnLabels[columnId] ?? columnId,
                      isVisible: column.getIsVisible(),
                      isPinned: isPinnedColumn(columnId),
                    },
                  ]
                : [];
            })}
            onVisibilityChange={(columnId, isVisible) =>
              table.getColumn(columnId)?.toggleVisibility(isVisible)
            }
            onReorder={onReorder}
          />
        </>
      }
      actions={
        <>
          {selectedCount > 0 && (
            <Button
              color="error"
              variant="outline"
              Icon={Trash2}
              label={content.deleteSelectedButton.label.value}
              disabled={!access.canDelete}
              onClick={() => {
                const ids = table
                  .getSelectedRowModel()
                  .rows.map((r: any) => r.original.id || r.original.key);
                state.setDictionaryToDelete(ids);
              }}
            >
              {content.deleteSelectedButton.text} ({selectedCount})
            </Button>
          )}

          {dashboard.data.duplicatePairs.length > 0 && (
            <PopoverStatic identifier="merge-duplicates-toolbar">
              <Button
                Icon={Blend}
                color="text"
                variant="outline"
                label={content.mergeDuplicatesButton.label.value}
                disabled={!hasDictionaryWritePermission || !access.canDelete}
                onClick={() => state.setIsMergeModalOpen(true)}
              >
                {content.mergeDuplicatesButton.text({
                  count: dashboard.data.duplicatePairs.length,
                })}
              </Button>
              <PopoverStatic.Detail
                xAlign="end"
                identifier="merge-duplicates-toolbar"
              >
                <Container className="p-3" roundedSize="xl">
                  <p>{content.mergeDuplicatesButton.popover}</p>
                </Container>
              </PopoverStatic.Detail>
            </PopoverStatic>
          )}

          {isEditorSidebarOpen && (
            <PushUnmergedDictionariesButton
              hasDictionaryWritePermission={hasDictionaryWritePermission}
              onPushed={dashboard.actions.refetch}
            />
          )}

          <DictionaryTransferButtons
            {...dashboard.queries}
            hasFilters={
              Boolean(params.search) ||
              appliedFilterCount > 0 ||
              Boolean(dashboard.queries.filteredQuery.keys)
            }
            selectedDictionaries={table
              .getSelectedRowModel()
              .rows.map(({ original }) => original)}
            canImport={hasDictionaryWritePermission}
          />

          <ViewModeToggle value={viewMode} onChange={onViewModeChange} />

          <PopoverStatic identifier="create-dictionary-toolbar">
            <Button
              Icon={Plus}
              isExpanding
              color="text"
              label={content.createDictionaryButton.label.value}
              disabled={!hasDictionaryWritePermission}
              onClick={() => state.setIsCreationModalOpen(true)}
            >
              {content.createDictionaryButton.text}
            </Button>
            <PopoverStatic.Detail
              xAlign="end"
              identifier="create-dictionary-toolbar"
            >
              <Container className="p-3" roundedSize="xl">
                <p>{content.createDictionaryButton.popover}</p>
              </Container>
            </PopoverStatic.Detail>
          </PopoverStatic>
        </>
      }
    />
  );
};
