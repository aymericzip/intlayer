'use client';

import { Tag } from '@components/Tag';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FC, ReactNode } from 'react';
import { getDictionaryVariantTagLabels } from '../dictionaryVariant';
import { DictionaryVariantTags } from '../DictionaryVariantTags';
import { isSameDictionary } from '../SiblingSwitcher/siblingSelection';
import { EmptyCell, LinkedEntitiesTable } from './LinkedEntitiesTable';

type LinkedDictionaryColumn =
  | 'key'
  | 'locale'
  | 'variant'
  | 'item'
  | 'tags'
  | 'title';

export type LinkedDictionariesTableProps = {
  title: ReactNode;
  dictionaries: Dictionary[];
  /** Highlighted row, not clickable. */
  currentDictionary: Dictionary;
  /** Rows are clickable only when provided. */
  onSelectDictionary?: (dictionary: Dictionary) => void;
  labels: Record<LinkedDictionaryColumn | 'current', ReactNode>;
};

/** True when at least one dictionary fills the column. */
const getIsColumnFilled = (
  dictionaries: Dictionary[],
  column: LinkedDictionaryColumn
): boolean =>
  dictionaries.some((dictionary) => {
    if (column === 'locale') return Boolean(dictionary.locale);
    if (column === 'variant') return dictionary.variant !== undefined;
    if (column === 'item') return dictionary.item !== undefined;
    if (column === 'tags') return (dictionary.tags?.length ?? 0) > 0;
    if (column === 'title') return Boolean(dictionary.title);

    return Boolean(dictionary.key);
  });

/**
 * Table of dictionaries linked to the edited one. Columns no row fills are
 * dropped, so a key without variants shows no variant column.
 */
export const LinkedDictionariesTable: FC<LinkedDictionariesTableProps> = ({
  title,
  dictionaries,
  currentDictionary,
  onSelectDictionary,
  labels,
}) => {
  const columns = (
    ['key', 'locale', 'variant', 'item', 'tags', 'title'] as const
  ).filter((column) => getIsColumnFilled(dictionaries, column));

  const getIsCurrent = (dictionary: Dictionary): boolean =>
    isSameDictionary(dictionary, currentDictionary);

  const renderCell = (
    dictionary: Dictionary,
    column: LinkedDictionaryColumn
  ): ReactNode => {
    if (column === 'key')
      return (
        <span className="flex items-center gap-2">
          <span className="font-mono" dir="ltr">
            {dictionary.key}
          </span>
          {getIsCurrent(dictionary) && (
            <Tag color="text" size="xs">
              {labels.current}
            </Tag>
          )}
        </span>
      );

    if (column === 'locale')
      return dictionary.locale ? (
        <Tag color="neutral" size="xs" dir="ltr">
          {String(dictionary.locale)}
        </Tag>
      ) : (
        <EmptyCell />
      );

    if (column === 'variant')
      return getDictionaryVariantTagLabels(dictionary.variant).length === 0 ? (
        <EmptyCell />
      ) : (
        <DictionaryVariantTags variant={dictionary.variant} />
      );

    if (column === 'item')
      return dictionary.item === undefined ? (
        <EmptyCell />
      ) : (
        <Tag color="neutral" size="xs">
          {dictionary.item}
        </Tag>
      );

    if (column === 'tags')
      return dictionary.tags?.length ? (
        <div className="flex flex-wrap gap-1">
          {dictionary.tags.map((tag) => (
            <Tag key={tag} color="neutral" size="xs">
              {tag}
            </Tag>
          ))}
        </div>
      ) : (
        <EmptyCell />
      );

    return dictionary.title || <EmptyCell />;
  };

  return (
    <LinkedEntitiesTable
      title={title}
      entities={dictionaries}
      columns={columns}
      labels={labels}
      getEntityKey={(dictionary) =>
        String(dictionary.id ?? dictionary.localId ?? dictionary.key)
      }
      getIsCurrent={getIsCurrent}
      onSelectEntity={onSelectDictionary}
      renderCell={renderCell}
    />
  );
};
