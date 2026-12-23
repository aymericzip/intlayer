import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { BackgroundLayout } from '~/components/BackgroundLayout';
import {
  BLOG_POSTS,
  editPost,
  isTranslatableField,
  type PostField,
  SAMPLE_LOCALES,
  type SampleLocale,
} from './blogPosts';
import { type PostSort, sortPosts } from './postQuery';
import { RecordGrid } from './RecordGrid';

const INITIAL_SORT: PostSort = { field: 'publishedAt', direction: 'desc' };

/** Opening screen: the copy on the lines of the page, then a table to edit. */
export const DatabaseHero: FC<{ actions: ReactNode }> = ({ actions }) => {
  const { hero } = useIntlayer('database-page');
  const { locale: pageLocale } = useLocale();
  // The language of the page first, when the sample has it
  const [locale, setLocale] = useState<SampleLocale>(
    SAMPLE_LOCALES.find((sampleLocale) => sampleLocale === pageLocale) ?? 'en'
  );
  const [sort, setSort] = useState<PostSort>(INITIAL_SORT);
  // Sorted on request only: a row must not move while it is being edited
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

  const changeLocale = (nextLocale: SampleLocale) => {
    setLocale(nextLocale);
    if (isTranslatableField(sort.field)) {
      setPosts(sortPosts(posts, sort, nextLocale));
    }
  };

  return (
    <section className="relative isolate">
      <BackgroundLayout squaresSide="end" />
      <div className="px-4 pt-16 pb-12 sm:px-6 md:px-12 md:pt-24 md:pb-20">
        <h1 className="max-w-4xl text-5xl leading-[1.02] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-7xl">
          {hero.title}
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          {hero.description}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>
        <p className="mt-6 text-sm text-foreground">{hero.preview}</p>
      </div>
      <RecordGrid
        posts={posts}
        locale={locale}
        onLocaleChange={changeLocale}
        onSelectField={toggleSort}
        onEdit={(edit) => setPosts(editPost(posts, edit, locale))}
        sort={sort}
        className="border-y border-text/15"
      />
    </section>
  );
};
