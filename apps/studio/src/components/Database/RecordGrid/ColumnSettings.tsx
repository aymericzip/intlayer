import { Button } from '@intlayer/design-system/button';
import { ArrowDown, ArrowUp } from '@intlayer/design-system/icons';
import { Checkbox } from '@intlayer/design-system/input';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ColumnsPopover } from '../ColumnsPopover';
import { type ColumnPreferences, moveColumn } from '../utils/columnPreferences';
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
    >
      <ul className="flex flex-col">
        {ordered.map((column, index) => (
          <li key={column} className="flex items-center gap-2 p-2">
            <Checkbox
              id={`column-${column}`}
              name={`column-${column}`}
              color="text"
              size="sm"
              checked={!hiddenColumns.has(column)}
              label={
                <span className="whitespace-nowrap" dir="ltr">
                  {formatColumnLabel(column)}
                </span>
              }
              onChange={(event) =>
                onChange({
                  order: ordered,
                  hidden: event.target.checked
                    ? preferences.hidden.filter((hidden) => hidden !== column)
                    : [...preferences.hidden, column],
                })
              }
            />
            <div className="ms-auto flex">
              <Button
                label={columnSettings.moveUp.value}
                variant="hoverable"
                color="text"
                size="icon-sm"
                Icon={ArrowUp}
                disabled={index === 0}
                onClick={() =>
                  onChange({
                    ...preferences,
                    order: moveColumn(ordered, column, -1),
                  })
                }
              />
              <Button
                label={columnSettings.moveDown.value}
                variant="hoverable"
                color="text"
                size="icon-sm"
                Icon={ArrowDown}
                disabled={index === ordered.length - 1}
                onClick={() =>
                  onChange({
                    ...preferences,
                    order: moveColumn(ordered, column, 1),
                  })
                }
              />
            </div>
          </li>
        ))}
      </ul>
    </ColumnsPopover>
  );
};
