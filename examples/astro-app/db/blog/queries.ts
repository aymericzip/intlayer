import { query } from '@intlayer/db';
import { z } from 'zod';

/**
 * Reads a post by its slug, with its author and tags, in the requested locale.
 * `slug` is monolingual: the filter ignores the locale. `null` when no post
 * has this slug.
 *
 * @example
 * ```ts
 * const post = await getPostBySlug({ slug: 'hello-intlayer-database' }, { locale: 'fr' });
 * ```
 */
export const getPostBySlug = query({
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
