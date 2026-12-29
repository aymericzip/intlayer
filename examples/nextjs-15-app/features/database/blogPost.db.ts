import { mutation, query } from '@intlayer/db';
import { id } from '@intlayer/db/schema';
import { z } from 'zod';

/**
 * Reads a post by its slug, with its author and tags, in the requested locale.
 * `slug` is monolingual: the filter ignores the locale. `null` when no post
 * has this slug.
 *
 * @example
 * ```ts
 * const post = await blogPost.getPostBySlug({ slug: 'hello-intlayer-database' }, { locale: 'fr' });
 * ```
 */
export const getPostBySlug = query({
  key: 'blogPost',
  validation: { slug: z.string().regex(/^[a-z0-9-]+$/) },
  handler: async ({ db, locale }, { slug }) => {
    const { items } = await db.blogPost.list({
      where: { slug },
      locale: locale ?? 'en',
      limit: 1,
      include: { author: { select: ['name'] }, tags: true },
    });

    return items[0] ?? null;
  },
});

/**
 * Starts an A/B test on the title of a post: group B (`short_title`) only
 * overrides `title`, every other field comes from the base record. Written in
 * one locale, the title is translated into the others by Auto-fill.
 */
export const startTitleTest = mutation({
  key: 'blogPost',
  validation: {
    postId: id('blogPost'),
    shortTitle: z.string().min(1).max(120),
  },
  handler: async ({ db, locale }, { postId, shortTitle }) =>
    db.blogPost.upsertVariant(
      postId,
      'short_title',
      { title: shortTitle },
      { locale: locale ?? 'en' }
    ),
});

/**
 * Ends the A/B test of a post. When group B wins, its title is copied into the
 * base record with its translations (nothing is translated again); otherwise
 * the variant is deleted.
 */
export const endTitleTest = mutation({
  key: 'blogPost',
  validation: {
    postId: id('blogPost'),
    winner: z.enum(['default', 'short_title']),
  },
  handler: async ({ db }, { postId, winner }) => {
    if (winner === 'short_title') {
      await db.blogPost.promoteVariant(postId, 'short_title');
    } else {
      await db.blogPost.deleteVariant(postId, 'short_title');
    }
  },
});
