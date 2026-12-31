import { useGetTags } from '@intlayer/design-system/api';
import { H2 } from '@intlayer/design-system/headers';
import { EmptyState } from '@intlayer/design-system/studio';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { TagDetailsSkeleton } from './TagDetailsSkeleton';
import { TagEditionForm } from './TagEditionForm';
import { TagPageLayout } from './TagPageLayout';
import { TagsDictionariesList } from './TagsDictionariesList';

type TagDetailsProps = {
  tagKey: string;
};

export const TagDetails: FC<TagDetailsProps> = ({ tagKey }) => {
  const { dictionariesListTitle } = useIntlayer('tag-details');
  const { noTagView } = useIntlayer('tag-list');
  const { data: tagResponse, isLoading } = useGetTags({
    keys: tagKey,
    includeDictionaryTags: 'true',
  });
  const tag = tagResponse?.data?.[0];

  if (isLoading) return <TagDetailsSkeleton />;

  if (!tag) {
    return (
      <TagPageLayout title={tagKey}>
        <EmptyState glyph="tag" title={noTagView.title} />
      </TagPageLayout>
    );
  }

  return (
    <TagEditionForm key={tag.key} tag={tag}>
      <div className="flex flex-col gap-4">
        <H2 className="px-4 md:px-10">{dictionariesListTitle}</H2>
        <TagsDictionariesList tagKey={tag.key} />
      </div>
    </TagEditionForm>
  );
};
