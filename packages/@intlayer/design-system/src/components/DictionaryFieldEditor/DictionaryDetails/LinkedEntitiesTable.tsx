'use client';

import { ScrollFade } from '@components/ScrollFade';
import { DATA_TABLE_CLASS_NAMES } from '@components/Studio/dataTableStyles';
import { Table } from '@components/Table';
import { cn } from '@utils/cn';
import { type ReactNode, useId } from 'react';

export type LinkedEntitiesTableProps<Entity, Column extends string> = {
  title: ReactNode;
  entities: Entity[];
  columns: readonly Column[];
  labels: Record<Column, ReactNode>;
  getEntityKey: (entity: Entity) => string;
  renderCell: (entity: Entity, column: Column) => ReactNode;
  /** Highlighted row, not clickable. */
  getIsCurrent?: (entity: Entity) => boolean;
  /** Rows are clickable only when provided. */
  onSelectEntity?: (entity: Entity) => void;
};

export const EmptyCell = () => <span className="text-neutral">-</span>;

/** Entities linked to the edited dictionary, styled as the dashboard lists. */
export const LinkedEntitiesTable = <Entity, Column extends string>({
  title,
  entities,
  columns,
  labels,
  getEntityKey,
  renderCell,
  getIsCurrent,
  onSelectEntity,
}: LinkedEntitiesTableProps<Entity, Column>) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <h3 id={titleId} className="text-sm text-neutral">
        {title}
      </h3>
      <div className={DATA_TABLE_CLASS_NAMES.frame}>
        <ScrollFade orientation="both" className="relative max-h-96 w-full">
          <Table
            aria-labelledby={titleId}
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
                {columns.map((column) => (
                  <th
                    key={column}
                    className={DATA_TABLE_CLASS_NAMES.headerCell}
                  >
                    {labels[column]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entities.map((entity) => {
                const isCurrent = getIsCurrent?.(entity) ?? false;
                const isSelectable = Boolean(onSelectEntity) && !isCurrent;

                return (
                  <tr
                    key={getEntityKey(entity)}
                    aria-current={isCurrent || undefined}
                    className={cn(
                      DATA_TABLE_CLASS_NAMES.row,
                      !isSelectable && 'cursor-default',
                      isCurrent && 'bg-card/40'
                    )}
                    {...(isSelectable && {
                      tabIndex: 0,
                      onClick: () => onSelectEntity?.(entity),
                      onKeyDown: (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onSelectEntity?.(entity);
                        }
                      },
                    })}
                  >
                    {columns.map((column) => (
                      <td key={column} className={DATA_TABLE_CLASS_NAMES.cell}>
                        {renderCell(entity, column)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </ScrollFade>
      </div>
    </section>
  );
};
