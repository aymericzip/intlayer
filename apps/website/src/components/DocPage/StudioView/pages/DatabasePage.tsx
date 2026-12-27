import { type FC, useState } from 'react';
import { useLocale } from 'react-intlayer';
import {
  BLOG_POSTS,
  editPost,
  type PostField,
  SAMPLE_LOCALES,
  type SampleLocale,
} from '~/components/DatabaseLandingPage/blogPosts';
import {
  type PostSort,
  sortPosts,
} from '~/components/DatabaseLandingPage/postQuery';
import { RecordGrid } from '~/components/DatabaseLandingPage/RecordGrid';

const INITIAL_SORT: PostSort = { field: 'publishedAt', direction: 'desc' };

/** Records of a table, edited in place. */
export const DatabasePage: FC = () => {
  const { locale: pageLocale } = useLocale();
  const [locale, setLocale] = useState<SampleLocale>(
    SAMPLE_LOCALES.find((sampleLocale) => sampleLocale === pageLocale) ?? 'en'
  );
  const [sort, setSort] = useState<PostSort>(INITIAL_SORT);
  const [posts, setPosts] = useState(() =>
    sortPosts(BLOG_POSTS, INITIAL_SORT, locale)
  );

  const toggleSort = (field: PostField) => {
    const nextSort: PostSort = {
      field,
      direction:
        sort.field === field && sort.direction === 'asc' ? 'desc' : 'asc',
    };
    setSort(nextSort);
    setPosts(sortPosts(posts, nextSort, locale));
  };

  return (
    <RecordGrid
      posts={posts}
      locale={locale}
      onLocaleChange={setLocale}
      onSelectField={toggleSort}
      onEdit={(edit) => setPosts(editPost(posts, edit, locale))}
      sort={sort}
      className="overflow-hidden rounded-lg border border-text/15"
    />
  );
};
