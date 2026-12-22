import { DatabaseError, mutation } from '@intlayer/db';
import { id } from '@intlayer/db/schema';
import { z } from 'zod';

/**
 * Adds a comment under a post. The backend also checks the reference, but
 * reading the post first returns a clear `RECORD_NOT_FOUND`.
 *
 * Server only: in a client bundle `mutation()` is a stub raising
 * `SERVER_ONLY`. Call it from an API route, a loader or a server action.
 */
export const addComment = mutation({
  validation: {
    postId: id('blogPost'),
    authorName: z.string().min(1).max(80),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db }, { postId, authorName, body }) => {
    const post = await db.blogPost.get(postId, { select: ['slug'] });

    if (!post) {
      throw new DatabaseError('RECORD_NOT_FOUND', {
        table: 'blogPost',
        id: postId,
      });
    }

    return db.comment.insert({ postId, authorName, body });
  },
});

/**
 * Starts an A/B test on the title of a post: group B (`short_title`) only
 * overrides `title`, every other field comes from the base record. Written in
 * one locale, the title is translated into the others by Auto-fill.
 */
export const startTitleTest = mutation({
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
