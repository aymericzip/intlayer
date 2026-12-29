import { DatabaseError, mutation } from '@intlayer/db';
import { id } from '@intlayer/db/schema';
import { z } from 'zod';

/**
 * Adds a comment under a post. The backend also checks the reference, but
 * reading the post first returns a clear `RECORD_NOT_FOUND`.
 *
 * Intlayer finds the `.db.ts` files at build time. `key` is the export of
 * `@intlayer/db` the function is called on. Never import the file itself, which
 * runs on the server only:
 *
 * ```ts
 * import { comment } from '@intlayer/db';
 *
 * await comment.addComment({ postId, authorName, body });
 * ```
 */
export const addComment = mutation({
  key: 'comment',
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
