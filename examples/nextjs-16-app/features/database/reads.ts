import type { DatabaseLocale, Id } from '@intlayer/db';
import { db } from '../../lib/db';

/** Groups of the A/B test on post titles. `default` is the base record. */
export const AB_TEST_GROUPS = ['default', 'short_title'] as const;

/** Group of a visitor in the A/B test. */
export type AbTestGroup = (typeof AB_TEST_GROUPS)[number];

/**
 * Latest posts: only the fields of a card (`select`), the author's name, the
 * tags and the number of comments, in one request. Translatable fields come
 * back as strings in `locale`.
 */
export const listLatestPosts = (locale: DatabaseLocale, group: AbTestGroup) =>
  db.blogPost.list({
    locale,
    variant: group,
    select: ['slug', 'title', 'excerpt', 'publishedAt'],
    include: {
      author: { select: ['name'] },
      tags: true,
      comments: { count: true }, // inverse relation: its count only on `list`
    },
    orderBy: { publishedAt: 'desc' },
    limit: 5,
  });

/** A post of {@link listLatestPosts}, typed from the options of the read. */
export type PostSummary = Awaited<
  ReturnType<typeof listLatestPosts>
>['items'][number];

/**
 * A post with its author, its tags, a page of its latest comments and the
 * translation status of each translatable field.
 */
export const getPostDetail = (
  postId: Id<'blogPost'>,
  locale: DatabaseLocale,
  group: AbTestGroup
) =>
  db.blogPost.get(postId, {
    locale,
    variant: group,
    include: {
      author: true,
      tags: true,
      comments: { orderBy: { _createdAt: 'desc' }, limit: 5 },
    },
    withTranslationStatus: true,
  });

/** A post of {@link getPostDetail}. */
export type PostDetail = NonNullable<Awaited<ReturnType<typeof getPostDetail>>>;

/**
 * Title of a post in every locale. Without `locale`, a translatable field is a
 * value per locale (`{ en, fr, es }`); monolingual fields keep their type.
 */
export const getPostTitles = (postId: Id<'blogPost'>) =>
  db.blogPost.get(postId, { select: ['title'] });
