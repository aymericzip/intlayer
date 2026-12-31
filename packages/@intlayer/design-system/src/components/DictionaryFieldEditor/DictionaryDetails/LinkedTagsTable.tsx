'use client';

import type { FC, ReactNode } from 'react';
import { EmptyCell, LinkedEntitiesTable } from './LinkedEntitiesTable';

/** Tag of the edited dictionary; `name`/`description` absent when unknown. */
export type LinkedTag = {
  key: string;
  name?: string;
  description?: string;
};

type LinkedTagColumn = 'key' | 'name' | 'description';

export type LinkedTagsTableProps = {
  title: ReactNode;
  tags: LinkedTag[];
  /** Rows are clickable only when provided. */
  onSelectTag?: (tagKey: string) => void;
  labels: Record<LinkedTagColumn, ReactNode>;
};

/** Tags of the edited dictionary; columns no row fills are dropped. */
export const LinkedTagsTable: FC<LinkedTagsTableProps> = ({
  title,
  tags,
  onSelectTag,
  labels,
}) => {
  const columns = (['key', 'name', 'description'] as const).filter((column) =>
    tags.some((tag) => Boolean(tag[column]))
  );

  const renderCell = (tag: LinkedTag, column: LinkedTagColumn): ReactNode => {
    if (column === 'key')
      return (
        <span className="font-mono" dir="ltr">
          {tag.key}
        </span>
      );

    if (column === 'description' && tag.description)
      return (
        <span className="line-clamp-2 max-w-xs whitespace-normal text-neutral">
          {tag.description}
        </span>
      );

    return tag[column] || <EmptyCell />;
  };

  return (
    <LinkedEntitiesTable
      title={title}
      entities={tags}
      columns={columns}
      labels={labels}
      getEntityKey={(tag) => tag.key}
      onSelectEntity={onSelectTag && ((tag) => onSelectTag(tag.key))}
      renderCell={renderCell}
    />
  );
};
