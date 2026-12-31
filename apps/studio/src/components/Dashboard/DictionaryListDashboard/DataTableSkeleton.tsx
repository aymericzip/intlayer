import {
  DataTableCell,
  DataTableContainer,
  DataTableHeaderCell,
  DataTableStaticRow,
  DATA_TABLE_CLASS_NAMES,
  PINNED_ACTIONS_CLASS_NAMES,
} from '@intlayer/design-system/studio';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import {
  Skeleton,
  SKELETON_GROUP_CLASS_NAME,
  SkeletonGroup,
} from '#components/Skeleton';
import { ResponsiveCardGrid } from '#components/ViewMode/ResponsiveCardGrid';
import { isActionsColumn } from '#hooks/useColumnOrder';

const DEFAULT_ROW_COUNT = 10;

/** Widths of the text cells, shifted at each row so that lines look written. */
const CELL_WIDTH_CLASS_NAMES = [
  'w-32',
  'w-20',
  'w-28',
  'w-16',
  'w-24',
] as const;

/** Columns narrowed to their control. */
const CONTROL_CLASS_NAMES: Record<string, string> = {
  selection: 'size-4 mx-auto',
  actions: 'size-6 mx-auto',
};

type DataTableSkeletonRowsProps = {
  /** Columns shown, `selection` and `actions` being controls. */
  columnIds: string[];
  rowCount?: number;
};

/** Body rows of a data table still loading, under its real header. */
export const DataTableSkeletonRows: FC<DataTableSkeletonRowsProps> = ({
  columnIds,
  rowCount = DEFAULT_ROW_COUNT,
}) =>
  Array.from({ length: rowCount }, (_, rowIndex) => (
    <DataTableStaticRow
      // oxlint-disable-next-line react/no-array-index-key -- static placeholder
      key={rowIndex}
      aria-hidden
      className={SKELETON_GROUP_CLASS_NAME}
    >
      {columnIds.map((columnId, columnIndex) => (
        <DataTableCell
          key={columnId}
          className={cn(
            isActionsColumn(columnId) && PINNED_ACTIONS_CLASS_NAMES.cell
          )}
        >
          <div className="flex h-6 items-center">
            <Skeleton
              className={
                CONTROL_CLASS_NAMES[columnId] ??
                cn(
                  'h-3.5',
                  CELL_WIDTH_CLASS_NAMES[
                    (rowIndex + columnIndex) % CELL_WIDTH_CLASS_NAMES.length
                  ]
                )
              }
            />
          </div>
        </DataTableCell>
      ))}
    </DataTableStaticRow>
  ));

/** Cards of a data table still loading, in grid mode. */
export const DataTableSkeletonCards: FC<{
  cardCount?: number;
  /** Classes of the grid, merged over the default columns. */
  className?: string;
}> = ({ cardCount = 8, className }) => (
  <SkeletonGroup>
    <ResponsiveCardGrid className={cn('px-4 pb-2 md:px-10', className)}>
      {Array.from({ length: cardCount }, (_, cardIndex) => (
        <div
          // oxlint-disable-next-line react/no-array-index-key -- static placeholder
          key={cardIndex}
          className="flex flex-col gap-3 rounded-2xl border border-neutral/20 p-4"
        >
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
          <div className="mt-auto flex gap-4 border-t border-neutral/20 pt-3">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      ))}
    </ResponsiveCardGrid>
  </SkeletonGroup>
);

type DataTableSkeletonProps = DataTableSkeletonRowsProps & {
  className?: string;
};

/** Whole data table still loading, when its columns are not known yet. */
export const DataTableSkeleton: FC<DataTableSkeletonProps> = ({
  columnIds,
  rowCount,
  className,
}) => (
  <div aria-hidden className={cn('w-full', className)}>
    <DataTableContainer className={DATA_TABLE_CLASS_NAMES.framedTable}>
      <thead>
        <tr className={DATA_TABLE_CLASS_NAMES.headerRow}>
          {columnIds.map((columnId) => (
            <DataTableHeaderCell
              key={columnId}
              data-scroll-fade-inset={
                isActionsColumn(columnId) ? 'end' : undefined
              }
              className={cn(
                isActionsColumn(columnId) &&
                  PINNED_ACTIONS_CLASS_NAMES.headerCell
              )}
            >
              <Skeleton
                className={cn(
                  'my-0.5 h-3 w-16',
                  columnId in CONTROL_CLASS_NAMES && 'mx-auto w-4'
                )}
              />
            </DataTableHeaderCell>
          ))}
        </tr>
      </thead>
      <tbody>
        <DataTableSkeletonRows columnIds={columnIds} rowCount={rowCount} />
      </tbody>
    </DataTableContainer>
  </div>
);

/** Dashboard list still loading: its toolbar and its framed table. */
export const DataListSkeleton: FC<DataTableSkeletonRowsProps> = ({
  columnIds,
  rowCount,
}) => (
  <div className="flex w-full flex-1 flex-col gap-6">
    <div className="flex items-center justify-between gap-4 px-4 md:px-10">
      <div className="flex flex-1 items-center gap-4">
        <Skeleton className="h-9 w-full max-w-md rounded-xl max-lg:max-w-none" />
        <Skeleton className="size-9 shrink-0 rounded-xl" />
      </div>
      <Skeleton className="h-8 w-32 shrink-0 rounded-xl max-sm:hidden" />
    </div>
    <div className={cn(DATA_TABLE_CLASS_NAMES.frame, 'mx-4 md:mx-10')}>
      <DataTableSkeleton columnIds={columnIds} rowCount={rowCount} />
    </div>
  </div>
);

/** Default columns of the dictionary list. */
const DICTIONARY_COLUMN_IDS = [
  'selection',
  'key',
  'title',
  'tags',
  'type',
  'location',
  'updatedAt',
  'actions',
];

/** Dictionary list still loading. */
export const DictionaryListSkeleton: FC = () => (
  <div className="flex size-full flex-1 py-4">
    <DataListSkeleton columnIds={DICTIONARY_COLUMN_IDS} />
  </div>
);
