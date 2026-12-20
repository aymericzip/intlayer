import { useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Checkbox, SearchInput } from '@intlayer/design-system/input';
import { PopoverStatic } from '@intlayer/design-system/popover';
import type { Dictionary } from '@intlayer/types/dictionary';
import { Blend, Columns, Plus, Trash2 } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FilterButton } from '#components/Filters/FilterButton';
import { TOOLBAR_BUTTON_CLASS_NAME } from '#components/ViewMode/toolbarButtonClassName';
import { ViewModeToggle } from '#components/ViewMode/ViewModeToggle';
import {
  DashboardRightPanelId,
  useDashboardRightPanel,
} from '#hooks/useDashboardRightPanel';
import { useDynamicDictionarySections } from '#hooks/useDynamicDictionarySections';
import type { ViewMode } from '#hooks/useViewMode';
import type { DataTableInstance } from '#utils/reactTable';
import {
  countDictionaryFilters,
  parseDictionaryFilters,
} from './dictionaryFilters';
import { PushUnmergedDictionariesButton } from './PushUnmergedDictionariesButton';
import type { useDictionaryDashboard } from './useDictionaryDashboard';

interface DictionaryToolbarProps {
  dashboard: ReturnType<typeof useDictionaryDashboard>;
  table: DataTableInstance<Dictionary>;
  viewMode: ViewMode;
  onViewModeChange: (viewMode: ViewMode) => void;
}

export const DictionaryToolbar: FC<DictionaryToolbarProps> = ({
  dashboard,
  table,
  viewMode,
  onViewModeChange,
}) => {
  const content = useIntlayer('dictionary-list');
  const { params, setParams, state } = dashboard;
  const { session } = useSession();
  const { settings: sectionSettings, setSetting } =
    useDynamicDictionarySections();
  const hasDictionaryWritePermission =
    (session?.permissions?.includes('dictionary:admin') ||
      session?.permissions?.includes('dictionary:write')) ??
    false;

  const { isOpen: checkIsOpen } = useDashboardRightPanel();
  const isEditorSidebarOpen = checkIsOpen(DashboardRightPanelId.VisualEditor);

  const selectedCount = Object.keys(state.rowSelection).length;

  const appliedFilterCount = countDictionaryFilters(
    parseDictionaryFilters(params, dashboard)
  );

  return (
    <div className="flex items-center justify-between gap-4 px-10">
      <div className="flex flex-1 items-center gap-4">
        <div className="w-full max-w-md">
          <SearchInput
            placeholder={content.searchPlaceholder.value}
            name="search"
            value={params.search}
            className="h-9! rounded-lg! border-text/10! bg-text/5! py-0! ps-8! text-sm! text-text/60! focus-within:border-text/10! focus-within:ring-0! hover:border-text/10! hover:bg-text/10! hover:ring-0! focus-visible:border-text/10! focus-visible:ring-0!"
            onChange={(event) =>
              setParams({ search: event.target.value, page: 1 })
            }
          />
        </div>

        <div className="flex items-center gap-2">
          <FilterButton
            appliedCount={appliedFilterCount}
            onClick={() => state.setIsFiltersModalOpen(true)}
          />
          <PopoverStatic identifier="dictionary-columns">
            <Button
              variant="hoverable"
              color="text"
              size="md"
              className={TOOLBAR_BUTTON_CLASS_NAME}
              Icon={Columns}
              label={content.selectColumns.value}
            >
              {content.columnsButton}
            </Button>
            <PopoverStatic.Detail
              identifier="dictionary-columns"
              isFocusable
              xAlign="end"
            >
              <Container
                className="flex w-max min-w-56 flex-col gap-1 p-3"
                roundedSize="xl"
              >
                <p className="mb-1 font-bold">{content.visibleColumns}</p>
                {table
                  .getAllLeafColumns()
                  .filter((column: any) => column.getCanHide())
                  .map((column: any) => (
                    <Checkbox
                      key={column.id}
                      id={`col-${column.id}`}
                      name={`col-${column.id}`}
                      color="text"
                      size="sm"
                      checked={column.getIsVisible()}
                      onChange={() => column.toggleVisibility()}
                      label={
                        column.id.charAt(0).toUpperCase() + column.id.slice(1)
                      }
                      labelClassName="gap-x-3 whitespace-nowrap p-2"
                    />
                  ))}
                <hr className="my-1 border-neutral/20" />
                <p className="mb-1 font-bold">
                  {content.dynamicSections.button}
                </p>
                {(['collections', 'variants', 'tags'] as const).map(
                  (section) => (
                    <Checkbox
                      key={section}
                      id={`section-${section}`}
                      name={`section-${section}`}
                      color="text"
                      size="sm"
                      checked={sectionSettings[section]}
                      onChange={(event) =>
                        setSetting(section, event.target.checked)
                      }
                      label={content.dynamicSections[section]}
                      labelClassName="gap-x-3 whitespace-nowrap p-2"
                    />
                  )
                )}
              </Container>
            </PopoverStatic.Detail>
          </PopoverStatic>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {selectedCount > 0 && (
          <Button
            color="error"
            variant="outline"
            Icon={Trash2}
            label={content.deleteSelectedButton.label.value}
            disabled={!hasDictionaryWritePermission}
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
              disabled={!hasDictionaryWritePermission}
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
              <Container className="p-3">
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

        <ViewModeToggle value={viewMode} onChange={onViewModeChange} />

        <PopoverStatic identifier="create-dictionary-toolbar">
          <Button
            Icon={Plus}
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
            <Container className="p-3">
              <p>{content.createDictionaryButton.popover}</p>
            </Container>
          </PopoverStatic.Detail>
        </PopoverStatic>
      </div>
    </div>
  );
};
