import { useGetTags } from '@intlayer/design-system/api';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { EmptyState } from '@intlayer/design-system/studio';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { TagDetailsSkeleton } from './TagDetailsSkeleton';
import { TagEditionForm } from './TagEditionForm';
import { TagPageLayout, type TagPageTab } from './TagPageLayout';
import { TagsDictionariesList } from './TagsDictionariesList';

const TAB_STORAGE_KEY = 'intlayer:tag-page:tab';

type TagDetailsProps = {
  tagKey: string;
};

export const TagDetails: FC<TagDetailsProps> = ({ tagKey }) => {
  const { noTagView } = useIntlayer('tag-list');
  const [tab, setTab] = usePersistedStore<TagPageTab>(
    TAB_STORAGE_KEY,
    'dictionaries'
  );
  const { data: tagResponse, isLoading } = useGetTags({
    keys: tagKey,
    includeDictionaryTags: 'true',
  });
  const tag = tagResponse?.data?.[0];

  if (isLoading) return <TagDetailsSkeleton tab={tab} />;

  if (!tag) {
    return (
      <TagPageLayout title={tagKey}>
        <EmptyState glyph="tag" title={noTagView.title} />
      </TagPageLayout>
    );
  }

  return (
    <TagEditionForm key={tag.key} tag={tag} tab={tab} onTabChange={setTab}>
      <TagsDictionariesList tagKey={tag.key} />
    </TagEditionForm>
  );
};
