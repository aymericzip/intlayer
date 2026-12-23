import {
  type BlogPost,
  getPostValue,
  type PostField,
  type SampleLocale,
} from './blogPosts';

export type SortDirection = 'asc' | 'desc';

export type PostSort = { field: PostField; direction: SortDirection };

/** Query written with the controls of the page. */
export type PostQuery = {
  /** Text searched in the title, empty for no filter. */
  titleContains: string;
  /** ISO day of the oldest post, `null` for no filter. */
  publishedSince: string | null;
  sort: PostSort;
  locale: SampleLocale;
  limit: number;
};

/** Page of `list`, with the position of the next one. */
export type PostPage = {
  items: BlogPost[];
  /** Start of the next page, `null` on the last one. */
  nextOffset: number | null;
};

/** Sorts records on a field, in the language they are read in. */
export const sortPosts = (
  posts: readonly BlogPost[],
  { field, direction }: PostSort,
  locale: SampleLocale
): BlogPost[] => {
  const sign = direction === 'asc' ? 1 : -1;

  return [...posts].sort(
    (firstPost, secondPost) =>
      sign *
      getPostValue(firstPost, field, locale).localeCompare(
        getPostValue(secondPost, field, locale),
        locale
      )
  );
};

/**
 * Runs a query on the sample records, as `db.blogPost.list` does: a filter on
 * a translatable field reads the requested locale.
 *
 * @param posts - Records of the table.
 * @param query - Query to run.
 * @param offset - Start of the page.
 */
export const runPostQuery = (
  posts: readonly BlogPost[],
  { titleContains, publishedSince, sort, locale, limit }: PostQuery,
  offset = 0
): PostPage => {
  const searchedText = titleContains.toLocaleLowerCase(locale);
  const matchingPosts = posts.filter(
    ({ title, publishedAt }) =>
      title[locale].toLocaleLowerCase(locale).includes(searchedText) &&
      (publishedSince === null || publishedAt >= publishedSince)
  );
  const nextOffset = offset + limit;

  return {
    items: sortPosts(matchingPosts, sort, locale).slice(offset, nextOffset),
    nextOffset: nextOffset < matchingPosts.length ? nextOffset : null,
  };
};

/** Writes a text as a single-quoted JavaScript string. */
const toStringLiteral = (text: string): string =>
  `'${text.replace(/[\\']/g, '\\$&')}'`;

/**
 * Writes the `db.blogPost.list` call of a query.
 *
 * @param query - Query to write.
 * @param hasCursor - Whether the call reads a following page.
 */
export const buildQueryCode = (
  { titleContains, publishedSince, sort, locale, limit }: PostQuery,
  hasCursor = false
): string => {
  const conditions = [
    titleContains &&
      `    title: { contains: ${toStringLiteral(titleContains)} },`,
    publishedSince &&
      `    publishedAt: { gte: new Date(${toStringLiteral(publishedSince)}) },`,
  ].filter(Boolean);

  return [
    'const { items, cursor } = await db.blogPost.list({',
    ...(conditions.length > 0 ? ['  where: {', ...conditions, '  },'] : []),
    `  orderBy: { ${sort.field}: '${sort.direction}' },`,
    `  limit: ${limit},`,
    ...(hasCursor ? ['  cursor: previousCursor,'] : []),
    `  locale: '${locale}',`,
    `  select: ['title', 'slug', 'publishedAt'],`,
    '});',
  ].join('\n');
};
