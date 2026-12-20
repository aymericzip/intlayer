import { BookOpen } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CommandEmptyState } from '#components/CommandEmptyState/CommandEmptyState';
import type { DictionaryListKind } from './dictionaryFilterType';

/** Pushes the dictionaries declared in the codebase to the CMS. */
export const PUSH_DICTIONARIES_COMMAND = 'npx intlayer push';

/** Empty state of a project without dictionaries: how to push them. */
export const EmptyDictionaries: FC<{ kind?: DictionaryListKind }> = ({
  kind = 'dictionary',
}) => {
  const { title, description, collection, variant } =
    useIntlayer('empty-dictionaries');

  return (
    <CommandEmptyState
      Icon={BookOpen}
      title={
        kind === 'collection'
          ? collection
          : kind === 'variant'
            ? variant
            : title
      }
      description={description}
      commands={[PUSH_DICTIONARIES_COMMAND]}
    />
  );
};
