import type {
  DatabaseJobAPI,
  DatabaseRecordAPI,
} from '@intlayer/backend-contract/database';
import type { TableField } from '@intlayer/db/core';
import { useTranslateDatabaseRecords } from '@intlayer/design-system/api';
import { Badge } from '@intlayer/design-system/badge';
import {
  getSortableColumnProps,
  useColumnSort,
  useTableAnimation,
} from '@intlayer/design-system/hooks';
import {
  ArrowRight,
  Check,
  Layers,
  Minus,
} from '@intlayer/design-system/icons';
import { Checkbox } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import { getAppDatabaseRecordRoute } from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import {
  DataTableCell as Td,
  DataTableHeaderCell as Th,
  DATA_TABLE_CLASS_NAMES,
  PINNED_ACTIONS_CLASS_NAMES,
  SORTABLE_HEADER_CLASS_NAME,
} from '@intlayer/design-system/studio';
import { Table } from '@intlayer/design-system/table';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { SortHeader } from '#components/Dashboard/DictionaryListDashboard/SortHeader';
import { Link } from '#components/Link/Link';
import { AIFillButton } from '../AIFillButton';
import { CopyableId } from '../CopyableId';
import { DatabaseRow } from '../DatabaseTable';
import { TranslationStatusBadge } from '../TranslationStatusBadge';
import type { TableDefinitionState } from '../useTableDefinition';
import { formatShortId } from '../utils/shortId';
import {
  getDisplayFieldPath,
  formatCellText,
  getMissingTranslationRecordIds,
  getSortableState,
  resolveCellValue,
  type SortableState,
  SYSTEM_COLUMNS,
  type SystemColumn,
} from '../utils/tableFields';
import { formatColumnLabel } from './formatColumnLabel';

/** Sort of the grid, reflected in the URL (UI-04). */
export type GridSort = {
  field: string;
  direction: 'asc' | 'desc';
  locale?: Locale;
};

type RecordGridProps = {
  definition: TableDefinitionState;
  records: DatabaseRecordAPI[];
  /** Visible columns in order: field paths and system columns. */
  columns: string[];
  /** Receives the visible columns in the order the user dragged them to. */
  onColumnsReorder: (columns: string[]) => void;
  locales: Locale[];
  defaultLocale: Locale;
  sort: GridSort | null;
  onSortChange: (sort: GridSort | null) => void;
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  /** Variant view: fields each record overrides (UI-44). */
  overriddenFieldsByRecord?: Map<string, Set<string>>;
  /** Variant column, shown when the table has at least one variant. */
  showVariantCount?: boolean;
  /** Called with the job of an AI fill started from the grid. */
  onJobStarted?: (job: DatabaseJobAPI) => void;
  /** Migration or full storage: no AI fill. */
  isWriteBlocked?: boolean;
};

/** Whether a column is a system column. */
const isSystemColumn = (column: string): column is SystemColumn =>
  (SYSTEM_COLUMNS as readonly string[]).includes(column);

type HeaderCellProps = {
  locale?: Locale;
  column: string;
  sortableState: SortableState;
  sort: GridSort | null;
  onSortChange: (sort: GridSort | null) => void;
  /** AI fill of the missing values of this locale column. */
  aiAction?: ReactNode;
};

/** Header of a column: a sort button, or a tooltip explaining why not (UI-21). */
const HeaderCell: FC<HeaderCellProps> = ({
  column,
  locale,
  sortableState,
  sort,
  onSortChange,
  aiAction,
}) => {
  const { grid } = useIntlayer('database-records');
  const direction =
    sort?.field === column && sort.locale === locale ? sort.direction : null;
  const label = formatColumnLabel(column);
  const heading = (
    <>
      <span dir="ltr" title={column}>
        {label}
      </span>
      {locale && (
        <span
          dir="ltr"
          className="rounded bg-neutral/10 px-1.5 py-0.5 text-xs font-medium text-text/75 uppercase"
        >
          {locale}
        </span>
      )}
    </>
  );

  if (!sortableState.sortable) {
    return (
      <Th
        scope="col"
        className={SORTABLE_HEADER_CLASS_NAME}
        {...getSortableColumnProps(column)}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            dir="ltr"
            title={grid.notSortable[sortableState.reason].value}
            aria-label={`${label}${locale ? ` ${locale}` : ''}: ${grid.notSortable[sortableState.reason].value}`}
            className="inline-flex cursor-help items-center gap-1.5 px-3 font-medium"
          >
            {heading}
          </button>
          {aiAction}
        </div>
      </Th>
    );
  }

  const columnId = locale ? `${column}:${locale}` : column;

  return (
    <Th
      scope="col"
      className={SORTABLE_HEADER_CLASS_NAME}
      {...getSortableColumnProps(column)}
      aria-sort={
        direction === 'asc'
          ? 'ascending'
          : direction === 'desc'
            ? 'descending'
            : 'none'
      }
    >
      <div className="flex items-center gap-1">
        <SortHeader
          columnId={columnId}
          label={locale ? `${label} ${locale}` : label}
          sortBy={direction ? columnId : undefined}
          sortOrder={direction ?? undefined}
          // Ascending, then descending, then back to the default order
          onSort={() =>
            onSortChange(
              direction === 'desc'
                ? null
                : {
                    field: column,
                    locale,
                    direction: direction === 'asc' ? 'desc' : 'asc',
                  }
            )
          }
        >
          {heading}
        </SortHeader>
        {aiAction}
      </div>
    </Th>
  );
};

type FieldCellProps = {
  record: DatabaseRecordAPI;
  field: TableField;
  locale: Locale;
  defaultLocale: Locale;
  isOverridden: boolean;
  isDisplayField: boolean;
};

/**
 * Value of a field: truncated, complete on hover or focus, never rendered as
 * markdown (UI-25). A translatable value read from another locale is dimmed
 * and names that locale; each translatable cell carries its status (UI-23).
 */
const FieldCell: FC<FieldCellProps> = ({
  record,
  field,
  locale,
  defaultLocale,
  isOverridden,
  isDisplayField,
}) => {
  const { grid } = useIntlayer('database-records');
  const resolved = resolveCellValue({ record, field, locale, defaultLocale });

  if (field.reference && !field.reference.many && resolved.value) {
    const recordId = String(resolved.value);

    return (
      <Td>
        <Link
          to={getAppDatabaseRecordRoute(field.reference.ref, recordId)}
          label={recordId}
          color="text"
          underlined
        >
          <span dir="ltr" title={recordId}>
            {formatShortId(recordId)}
          </span>
        </Link>
      </Td>
    );
  }

  const text =
    typeof resolved.value === 'boolean'
      ? resolved.value
        ? grid.yes.value
        : grid.no.value
      : formatCellText(resolved.value);

  return (
    <Td className={cn(isOverridden && 'bg-text/5')}>
      <div className="group/cell flex items-center gap-2">
        <div
          className={cn(
            'flex min-w-12 flex-1 items-center group-hover/cell:text-text',
            isDisplayField ? 'font-medium' : 'text-text/85',
            resolved.isFallback && 'text-neutral italic'
          )}
        >
          {typeof resolved.value === 'boolean' ? (
            <span
              className={cn(
                'flex size-5 items-center justify-center rounded-md',
                resolved.value ? 'bg-text/10 text-text' : 'text-neutral'
              )}
            >
              {resolved.value ? (
                <Check className="size-3.5" aria-hidden />
              ) : (
                <Minus className="size-3.5" aria-hidden />
              )}
            </span>
          ) : (
            <span
              dir="auto"
              className={cn(
                'block max-w-80 truncate tabular-nums group-focus-within/cell:wrap-break-word group-focus-within/cell:whitespace-normal',
                !text && 'text-neutral'
              )}
            >
              {text || '—'}
            </span>
          )}
        </div>
        {resolved.isFallback && resolved.locale && (
          <Badge color="neutral" variant="outline" size="sm">
            <span dir="ltr">{resolved.locale}</span>
          </Badge>
        )}
        {field.translatable && resolved.status && (
          <TranslationStatusBadge status={resolved.status} compact />
        )}
        {isOverridden && (
          <Badge color="text" variant="outline" size="sm">
            {grid.overridden}
          </Badge>
        )}
      </div>
    </Td>
  );
};

/** Grid of the records of a table, one page at a time (UI-20 to UI-26). */
export const RecordGrid: FC<RecordGridProps> = ({
  definition,
  records,
  columns,
  onColumnsReorder,
  locales,
  defaultLocale,
  sort,
  onSortChange,
  selectedIds,
  onSelectionChange,
  overriddenFieldsByRecord,
  showVariantCount = false,
  onJobStarted,
  isWriteBlocked = false,
}) => {
  const { locale: uiLocale } = useLocale();
  const { grid } = useIntlayer('database-records');
  const translateRecords = useTranslateDatabaseRecords();
  const { track } = useTracker();
  const animatedRef = useTableAnimation();
  useColumnSort(animatedRef, { onReorder: onColumnsReorder });
  const { table, fields } = definition;
  const displayPath = getDisplayFieldPath(definition.analysis);
  const fieldsByPath = new Map(fields.map((field) => [field.path, field]));
  // Keep one column per shared field, regardless of how many locales are visible.
  const displayColumns = columns.flatMap(
    (column): { column: string; locale?: Locale }[] =>
      fieldsByPath.get(column)?.translatable
        ? locales.map((locale) => ({ column, locale }))
        : [{ column }]
  );
  const dateFormat = new Intl.DateTimeFormat(uiLocale, {
    dateStyle: 'short',
    timeStyle: 'short',
  });
  const pageIds = records.map((record) => record._id);
  const isPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  /** Fills with AI the missing values of some records, fields and locales. */
  const fillWithAI = async (request: {
    recordIds: string[];
    fields?: string[];
    locales: Locale[];
  }) => {
    const result = await translateRecords.mutateAsync({
      table: table.name,
      ...request,
    });
    const job = result.data?.job;

    track('database_records_translated');
    if (job) onJobStarted?.(job);
  };

  /** Missing values of a translatable column in one locale, on this page. */
  const renderColumnAIFill = (field: TableField, locale: Locale) => {
    const recordIds = getMissingTranslationRecordIds({
      records,
      fields: [field],
      locale,
      defaultLocale,
    });

    if (recordIds.length === 0) return undefined;

    return (
      <AIFillButton
        label={`${grid.translateColumn.value} (${locale.toUpperCase()})`}
        hint={grid.translateColumn.value}
        disabled={isWriteBlocked}
        isLoading={translateRecords.isPending}
        onClick={() =>
          void fillWithAI({
            recordIds,
            fields: [field.path],
            locales: [locale],
          })
        }
      />
    );
  };

  /** Missing values of one record, in the visible locales. */
  const renderRecordAIFill = (record: DatabaseRecordAPI) => {
    const missingLocales = locales.filter(
      (locale) =>
        getMissingTranslationRecordIds({
          records: [record],
          fields,
          locale,
          defaultLocale,
        }).length > 0
    );

    if (missingLocales.length === 0) return null;

    return (
      <AIFillButton
        label={grid.translateRow.value}
        hint={grid.translateRow.value}
        disabled={isWriteBlocked}
        isLoading={translateRecords.isPending}
        onClick={() =>
          void fillWithAI({ recordIds: [record._id], locales: missingLocales })
        }
      />
    );
  };

  const toggleRecord = (recordId: string, isSelected: boolean) =>
    onSelectionChange(
      isSelected
        ? [...selectedIds, recordId]
        : selectedIds.filter((id) => id !== recordId)
    );

  return (
    <div className={DATA_TABLE_CLASS_NAMES.frame}>
      <ScrollFade
        ref={animatedRef}
        orientation="both"
        className="relative max-h-[65dvh]"
      >
        <Table
          className={cn(
            DATA_TABLE_CLASS_NAMES.table,
            DATA_TABLE_CLASS_NAMES.framedTable
          )}
        >
          <thead
            data-scroll-fade-inset="top"
            className="sticky top-0 z-10 bg-background"
          >
            <tr className={DATA_TABLE_CLASS_NAMES.headerRow}>
              <Th scope="col" className="w-10">
                <Checkbox
                  name="select-page"
                  size="sm"
                  color="text"
                  aria-label={grid.selectPage.value}
                  checked={isPageSelected}
                  onChange={(event) =>
                    onSelectionChange(
                      event.target.checked
                        ? [...new Set([...selectedIds, ...pageIds])]
                        : selectedIds.filter((id) => !pageIds.includes(id))
                    )
                  }
                />
              </Th>
              {displayColumns.map(({ column, locale }) => {
                const field = fieldsByPath.get(column);
                const sortableState: SortableState = field
                  ? getSortableState(field, table)
                  : { sortable: true };

                return (
                  <HeaderCell
                    key={locale ? `${column}:${locale}` : column}
                    column={column}
                    locale={locale}
                    sortableState={sortableState}
                    sort={sort}
                    onSortChange={onSortChange}
                    aiAction={
                      field?.translatable && locale
                        ? renderColumnAIFill(field, locale)
                        : undefined
                    }
                  />
                );
              })}
              {showVariantCount && <Th scope="col">{grid.variantCount}</Th>}
              <Th
                scope="col"
                data-scroll-fade-inset="end"
                className={cn('w-10', PINNED_ACTIONS_CLASS_NAMES.headerCell)}
              >
                <span className="sr-only">{grid.openRecord}</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => {
              const overriddenFields = overriddenFieldsByRecord?.get(
                record._id
              );

              return (
                <DatabaseRow
                  key={record._id}
                  className={cn(
                    DATA_TABLE_CLASS_NAMES.row,
                    // Same tint as the hover, which the pinned cell follows
                    'focus-within:bg-card/40',
                    selectedIds.includes(record._id) && 'bg-card/30'
                  )}
                >
                  <Td data-selection-cell>
                    <Checkbox
                      name={`select-${record._id}`}
                      size="sm"
                      color="text"
                      aria-label={grid.selectRecord.value}
                      checked={selectedIds.includes(record._id)}
                      onChange={(event) =>
                        toggleRecord(record._id, event.target.checked)
                      }
                    />
                  </Td>
                  {displayColumns.map(({ column, locale }) => {
                    if (column === '_id') {
                      return (
                        <Td key={column}>
                          {/* Same copyable ID as the dictionary list */}
                          <CopyableId id={record._id} />
                        </Td>
                      );
                    }
                    if (isSystemColumn(column)) {
                      const date =
                        column === '_createdAt'
                          ? record.createdAt
                          : record.updatedAt;

                      return (
                        <Td key={column}>
                          <time
                            dateTime={date}
                            className="text-sm whitespace-nowrap text-text/70"
                          >
                            {dateFormat.format(new Date(date))}
                          </time>
                        </Td>
                      );
                    }

                    const field = fieldsByPath.get(column);

                    return field ? (
                      <FieldCell
                        key={locale ? `${column}:${locale}` : column}
                        record={record}
                        isDisplayField={displayPath === column}
                        field={field}
                        locale={locale ?? defaultLocale}
                        defaultLocale={defaultLocale}
                        isOverridden={overriddenFields?.has(column) ?? false}
                      />
                    ) : (
                      <Td key={column} />
                    );
                  })}
                  {showVariantCount && (
                    <Td>
                      {(record.variantCount ?? 0) > 0 && (
                        <Tag color="neutral" size="xs">
                          <Layers className="size-3" aria-hidden />
                          <span className="tabular-nums">
                            {record.variantCount}
                          </span>
                        </Tag>
                      )}
                    </Td>
                  )}
                  <Td
                    className={cn(
                      PINNED_ACTIONS_CLASS_NAMES.cell,
                      'group-focus-within/row:bg-[color-mix(in_srgb,var(--color-card)_52%,var(--color-background))]',
                      selectedIds.includes(record._id) &&
                        PINNED_ACTIONS_CLASS_NAMES.selectedCell
                    )}
                  >
                    <div className="flex items-center gap-1">
                      {renderRecordAIFill(record)}
                      {/* Same arrow and hover detail as the dictionary list */}
                      <PopoverHint hint={grid.openRecordDetails} xAlign="end">
                        <Link
                          data-row-link
                          to={getAppDatabaseRecordRoute(table.name, record._id)}
                          search={(previous) => ({
                            ...previous,
                            locale: locales,
                          })}
                          label={grid.openRecord.value}
                          variant="invisible-link"
                          color="text"
                          className="flex size-7 rtl-mirror-icons items-center justify-center rounded-lg text-text/60 group-hover/row:text-text hover:bg-neutral/15"
                        >
                          <ArrowRight className="size-4" aria-hidden />
                        </Link>
                      </PopoverHint>
                    </div>
                  </Td>
                </DatabaseRow>
              );
            })}
          </tbody>
        </Table>
      </ScrollFade>
    </div>
  );
};
