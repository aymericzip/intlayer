import type {
  BlogCommentAPI,
  BlogCommentPublicAPI,
} from '@intlayer/backend-contract/blogComment';
import type { BlogComment } from '@/types/blogComment.types';

/** Lean or hydrated comment, as returned by the blog comment service. */
type BlogCommentRecord = Omit<BlogComment, 'id'> & {
  _id?: { toString(): string };
  id?: { toString(): string };
};

const toISOString = (date: Date | string): string =>
  date instanceof Date ? date.toISOString() : String(date);

/**
 * Maps a stored comment (lean object or document) to the admin wire shape.
 *
 * @param comment - The comment to map.
 * @returns The comment with string ids and ISO dates.
 */
export const mapBlogCommentToAPI = (
  comment: BlogCommentRecord
): BlogCommentAPI => ({
  id: String(comment._id ?? comment.id),
  blogSlug: comment.blogSlug,
  parentId: comment.parentId ? String(comment.parentId) : null,
  authorName: comment.authorName,
  authorEmail: comment.authorEmail,
  content: comment.content,
  status: comment.status,
  isAdminReply: Boolean(comment.isAdminReply),
  likeCount: comment.likeCount ?? 0,
  createdAt: toISOString(comment.createdAt),
  updatedAt: toISOString(comment.updatedAt),
});

/**
 * Maps a stored comment to the public wire shape: author email and liker
 * hashes stripped, `isLiked` set for the given visitor.
 *
 * @param comment - The comment to map, with `likerIds` selected.
 * @param visitorHash - Hash of the requesting visitor's id, if any.
 * @returns The comment without its author email.
 */
export const mapBlogCommentToPublicAPI = (
  comment: BlogCommentRecord,
  visitorHash?: string
): BlogCommentPublicAPI => {
  const { authorEmail: _authorEmail, ...publicComment } =
    mapBlogCommentToAPI(comment);

  return {
    ...publicComment,
    isLiked: visitorHash
      ? (comment.likerIds ?? []).includes(visitorHash)
      : false,
  };
};
