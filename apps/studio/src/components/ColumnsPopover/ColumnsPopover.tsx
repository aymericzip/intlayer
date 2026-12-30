import { Button } from '@intlayer/design-system/button';
import {
  getSortableItemProps,
  getSortableListProps,
  moveToIndex,
  SORTABLE_HANDLE_PROPS,
  useSortable,
} from '@intlayer/design-system/hooks';
import {
  Columns2 as Columns,
  GripVertical,
} from '@intlayer/design-system/icons';
import { Checkbox } from '@intlayer/design-system/input';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { TOOLBAR_BUTTON_CLASS_NAME } from '@intlayer/design-system/studio';
import { type ReactNode, useId } from 'react';
import { useIntlayer } from 'react-intlayer';

export type ColumnChoice<ColumnId extends string> = {
  id: ColumnId;
  label: ReactNode;
  isVisible: boolean;
  /** Always shown: the column can only be moved. */
  isRequired?: boolean;
  /** Kept at its place in the table: the column can only be hidden. */
  isPinned?: boolean;
};

type ColumnsPopoverProps<ColumnId extends string> = {
  identifier: string;
  /** Name of the button, and title of the panel by default. */
  title: string;
  /** Title of the panel. */
  heading?: ReactNode;
  /** Columns the user can hide or move, in display order. */
  columns: ColumnChoice<ColumnId>[];
  onVisibilityChange: (columnId: ColumnId, isVisible: boolean) => void;
  /** Called with the movable columns, in their new order. */
  onReorder: (columnIds: ColumnId[]) => void;
};

/** Shows, hides and reorders the columns of a table. */
export const ColumnsPopover = <ColumnId extends string>({
  identifier,
  title,
  heading = title,
  columns,
  onVisibilityChange,
  onReorder,
}: ColumnsPopoverProps<ColumnId>) => {
  const elementId = useId();
  const { reorderColumn } = useIntlayer('columns-popover');
  const { sortableRef } = useSortable({
    onMove: ({ itemId, index }) => {
      const movableIds = columns
        .filter(({ isPinned }) => !isPinned)
        .map(({ id }) => id);
      const movedId = movableIds.find((id) => id === itemId);

      if (movedId) onReorder(moveToIndex(movableIds, movedId, index));
      return movedId;
    },
  });

  return (
    <PopoverStatic identifier={identifier} className="shrink-0">
      <Button
        variant="hoverable"
        color="text"
        className={TOOLBAR_BUTTON_CLASS_NAME}
        isExpanding
        Icon={Columns}
        label={title}
      >
        {title}
      </Button>
      <PopoverStatic.Detail
        identifier={identifier}
        className="max-h-[65vh] w-max max-w-[90vw] min-w-56"
        isFocusable
        isScrollable
        scrollClassName="px-1.5 pb-1.5"
        header={<p className="p-3 font-bold">{heading}</p>}
      >
        <ul
          ref={sortableRef}
          {...getSortableListProps(identifier)}
          className="relative flex flex-col"
        >
          {columns.map(({ id, label, isVisible, isRequired, isPinned }) => (
            <li
              key={id}
              {...(!isPinned && {
                ...getSortableItemProps(id),
                ...SORTABLE_HANDLE_PROPS,
              })}
              className="flex items-center gap-1 pe-1.5 select-none"
            >
              {isPinned ? (
                <span className="size-7 shrink-0" aria-hidden />
              ) : (
                <button
                  type="button"
                  id={`${elementId}-move-${id}`}
                  aria-label={reorderColumn.value}
                  aria-labelledby={`${elementId}-move-${id} ${elementId}-label-${id}`}
                  title={reorderColumn.value}
                  className="flex size-7 shrink-0 cursor-grab items-center justify-center rounded-lg text-neutral hover:text-text focus-visible:ring-2 focus-visible:ring-text/15 focus-visible:outline-none"
                >
                  <GripVertical className="size-3.5" aria-hidden />
                </button>
              )}
              <Checkbox
                id={`${identifier}-${id}`}
                name={`${identifier}-${id}`}
                color="text"
                size="sm"
                checked={isVisible}
                disabled={isRequired}
                onChange={(event) =>
                  onVisibilityChange(id, event.target.checked)
                }
                label={<span id={`${elementId}-label-${id}`}>{label}</span>}
                labelClassName="gap-x-3 whitespace-nowrap py-2"
              />
            </li>
          ))}
        </ul>
      </PopoverStatic.Detail>
    </PopoverStatic>
  );
};
