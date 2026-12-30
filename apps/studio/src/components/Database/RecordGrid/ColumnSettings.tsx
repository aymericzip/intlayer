import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ColumnsPopover } from '#components/ColumnsPopover/ColumnsPopover';
import type { ColumnPreferences } from '../utils/columnPreferences';
import { formatColumnLabel } from './formatColumnLabel';

type ColumnSettingsProps = {
  /** Every column, in display order. */
  ordered: string[];
  preferences: ColumnPreferences;
  onChange: (preferences: ColumnPreferences) => void;
};

/** Shows, hides and reorders the columns of the grid (UI-24). */
export const ColumnSettings: FC<ColumnSettingsProps> = ({
  ordered,
  preferences,
  onChange,
}) => {
  const { columnSettings } = useIntlayer('database-records');
  const hiddenColumns = new Set(preferences.hidden);

  return (
    <ColumnsPopover
      identifier="database-columns"
      title={columnSettings.title.value}
      columns={ordered.map((column) => ({
        id: column,
        label: <span dir="ltr">{formatColumnLabel(column)}</span>,
        isVisible: !hiddenColumns.has(column),
      }))}
      onVisibilityChange={(column, isVisible) =>
        onChange({
          order: ordered,
          hidden: isVisible
            ? preferences.hidden.filter((hidden) => hidden !== column)
            : [...preferences.hidden, column],
        })
      }
      onReorder={(order) => onChange({ ...preferences, order })}
    />
  );
};
