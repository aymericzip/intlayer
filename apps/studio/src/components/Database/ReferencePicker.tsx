import type { DatabaseRecordAPI } from '@intlayer/backend-contract/database';
import {
  useGetDatabaseRecord,
  useQueryDatabaseRecords,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { X } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { getAppDatabaseRecordRoute } from '@intlayer/design-system/routes';
import type { Locale } from '@intlayer/types/allLocales';
import { type FC, useDeferredValue, useId, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { useTableDefinition } from './useTableDefinition';
import { formatShortId } from './utils/shortId';
import { formatRecordTitle, getDisplayFieldPath } from './utils/tableFields';

/** Number of records proposed while searching. */
const SEARCH_LIMIT = 10;

type ReferencePickerProps = {
  /** Referenced table. */
  table: string;
  /** Id of the referenced record. */
  value: string | undefined;
  onChange: (recordId: string | undefined) => void;
  /** Accessible name of the search field. */
  label: string;
  /** Locale of the displayed names. */
  locale: Locale;
  disabled?: boolean;
  /** Ids already picked (array of references): left out of the results. */
  excludedIds?: string[];
};

/** Name of a record: its display field, resolved to the locale. */
const getRecordName = (
  record: DatabaseRecordAPI | undefined,
  displayField: string
): string =>
  record
    ? formatRecordTitle(
        displayField === '_id' ? record._id : record.data[displayField]
      ) || record._id
    : '';

/**
 * Picks a record of another table by searching its first text field, and
 * links to the picked record (UI-22, UI-30).
 */
export const ReferencePicker: FC<ReferencePickerProps> = ({
  table,
  value,
  onChange,
  label,
  locale,
  disabled,
  excludedIds = [],
}) => {
  const { referencePicker } = useIntlayer('database-common');
  const listId = useId();
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search.trim());
  const { definition } = useTableDefinition(table);
  const displayField = definition
    ? getDisplayFieldPath(definition.analysis)
    : '_id';

  const selectedQuery = useGetDatabaseRecord(
    table,
    value ?? '',
    { locale },
    { enabled: Boolean(value) }
  );
  const resultsQuery = useQueryDatabaseRecords(
    table,
    {
      locale,
      limit: SEARCH_LIMIT,
      ...(deferredSearch && displayField !== '_id'
        ? { where: { [displayField]: { contains: deferredSearch } } }
        : {}),
    },
    { enabled: Boolean(definition) && !disabled && !value }
  );

  if (value) {
    const name = getRecordName(selectedQuery.data?.data?.record, displayField);

    return (
      <div className="flex items-center gap-2">
        <Link
          to={getAppDatabaseRecordRoute(table, value)}
          label={name || value}
          color="text"
          underlined
        >
          {name || <span dir="ltr">{value}</span>}
        </Link>
        {!disabled && (
          <Button
            label={referencePicker.clear.value}
            variant="hoverable"
            color="text"
            size="icon-sm"
            Icon={X}
            onClick={() => onChange(undefined)}
          />
        )}
      </div>
    );
  }

  const results = (resultsQuery.data?.data?.records ?? []).filter(
    (record) => !excludedIds.includes(record._id)
  );

  return (
    <div className="flex flex-col gap-1">
      <Input
        aria-label={label}
        aria-controls={listId}
        placeholder={referencePicker.searchPlaceholder.value}
        value={search}
        disabled={disabled}
        onChange={(event) => setSearch(event.target.value)}
      />
      {!disabled && (
        <ul
          id={listId}
          aria-label={label}
          className="flex max-h-48 flex-col overflow-y-auto rounded-lg border border-neutral/20"
        >
          {results.map((record) => (
            <li key={record._id}>
              <button
                type="button"
                className="w-full px-3 py-1.5 text-start text-sm hover:bg-neutral/10 focus-visible:bg-neutral/10"
                onClick={() => {
                  onChange(record._id);
                  setSearch('');
                }}
              >
                {getRecordName(record, displayField)}
                <span className="ms-2 text-xs text-neutral" dir="ltr">
                  {formatShortId(record._id)}
                </span>
              </button>
            </li>
          ))}
          {resultsQuery.isSuccess && results.length === 0 && (
            <li className="px-3 py-1.5 text-sm text-neutral">
              {referencePicker.noResult}
            </li>
          )}
        </ul>
      )}
    </div>
  );
};
