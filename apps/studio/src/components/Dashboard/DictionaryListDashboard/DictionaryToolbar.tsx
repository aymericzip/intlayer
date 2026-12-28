import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { useDictionaryAccess } from '@intlayer/design-system/dictionary-field-editor';
import {
  Blend,
  Columns2 as Columns,
  Plus,
  Trash2,
} from '@intlayer/design-system/icons';
import { Checkbox, SearchInput } from '@intlayer/design-system/input';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { TOOLBAR_BUTTON_CLASS_NAME } from '@intlayer/design-system/studio';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FilterButton } from '#components/Filters/FilterButton';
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
  const access = useDictionaryAccess();
  const { settings: sectionSettings, setSetting } =
    useDynamicDictionarySections();
  const hasDictionaryWritePermission = access.write === 'full';

  const { isOpen: checkIsOpen } = useDashboardRightPanel();
  const isEditorSidebarOpen = checkIsOpen(DashboardRightPanelId.VisualEditor);

  const selectedCount = Object.keys(state.rowSelection).length;

  const appliedFilterCount = countDictionaryFilters(
    parseDictionaryFilters(params, dashboard)
  );

  return (
    <div className="flex items-center justify-between gap-4 px-4 max-lg:flex-wrap max-lg:gap-y-3 md:px-10">
      <div className="flex flex-1 items-center gap-4 max-lg:contents">
        <div className="w-full max-w-md max-lg:max-w-none">
          <SearchInput
            placeholder={content.searchPlaceholder.value}
            name="search"
            value={params.search}
            onChange={(event) =>
              setParams({ search: event.target.value, page: 1 })
            }
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <FilterButton
            appliedCount={appliedFilterCount}
            onClick={() => state.setIsFiltersModalOpen(true)}
          />
          <PopoverStatic identifier="dictionary-columns">
            <Button
              variant="hoverable"
              color="text"
              className={TOOLBAR_BUTTON_CLASS_NAME}
              isExpanding
              Icon={Columns}
              label={content.selectColumns.value}
            >
              {content.columnsButton}
            </Button>
            <PopoverStatic.Detail identifier="dictionary-columns" isFocusable>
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

      <div className="flex items-center gap-2 max-lg:ms-auto max-lg:flex-wrap max-lg:justify-end">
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
      </div>
    </div>
  );
};
