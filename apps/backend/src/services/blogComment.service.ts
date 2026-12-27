import { createHash } from 'node:crypto';
import { BlogCommentModel } from '@schemas/blogComment.schema';
import { GenericError } from '@utils/errors';
import type { Types } from 'mongoose';
import type { BlogComment, BlogCommentStatus } from '@/types/blogComment.types';

/** Comment as read from MongoDB with `.lean()`. */
export type BlogCommentRecord = Omit<BlogComment, 'id'> & {
  _id: Types.ObjectId;
};

export type CreateBlogCommentData = Pick<
  BlogComment,
  'blogSlug' | 'authorName' | 'authorEmail' | 'content'
> & {
  /** Comment replied to; must be an approved comment of the same post. */
  parentId?: string;
  /** Initial status: `pending` for public comments, `approved` for admins. */
  status?: BlogCommentStatus;
  isAdminReply?: boolean;
};

export type FindBlogCommentsFilters = {
  blogSlug?: string;
  status?: BlogCommentStatus;
  page?: number;
  pageSize?: number;
};

/**
 * Returns a comment by id.
 *
 * @throws BLOG_COMMENT_NOT_FOUND when it does not exist.
 */
export const getBlogCommentById = async (
  commentId: string
): Promise<BlogCommentRecord> => {
  const comment = await BlogCommentModel.findById(commentId)
    .lean<BlogCommentRecord>()
    .exec();

  if (!comment) {
    throw new GenericError('BLOG_COMMENT_NOT_FOUND', { commentId });
  }

  return comment;
};

/** Like state of a comment for one visitor. */
export type BlogCommentLikeState = {
  likeCount: number;
  isLiked: boolean;
};

/**
 * Hashes a visitor id before it is stored or compared, so the database never
 * holds the token a browser uses to like comments.
 */
export const hashVisitorId = (visitorId: string): string =>
  createHash('sha256').update(visitorId).digest('hex');

/**
 * Creates a comment, pending moderation unless a status is given.
 * A reply must target an approved comment of the same post, so nobody can
 * attach a reply to a hidden or foreign comment.
 *
 * @throws BLOG_COMMENT_NOT_FOUND when the parent is missing, hidden or
 * belongs to another post.
 */
export const createBlogComment = async ({
  parentId,
  status = 'pending',
  isAdminReply = false,
  ...data
}: CreateBlogCommentData): Promise<BlogCommentRecord> => {
  if (parentId) {
    const parent = await BlogCommentModel.exists({
      _id: parentId,
      blogSlug: data.blogSlug,
      status: 'approved',
    });

    if (!parent) {
      throw new GenericError('BLOG_COMMENT_NOT_FOUND', {
        commentId: parentId,
      });
    }
  }

  const comment = await BlogCommentModel.create({
    ...data,
    parentId: parentId ?? null,
    status,
    isAdminReply,
  });

  return comment.toObject() as unknown as BlogCommentRecord;
};

/**
 * Returns the approved comments of a post, oldest first (public endpoint),
 * with their liker hashes so the caller can flag the visitor's likes.
 * Replies whose parent is not approved are left for the client to drop when
 * it builds the thread tree.
 */
export const getApprovedCommentsBySlug = async (
  blogSlug: string
): Promise<BlogCommentRecord[]> =>
  BlogCommentModel.find({ blogSlug, status: 'approved' })
    .select('+likerIds')
    .sort({ createdAt: 1 })
    .lean<BlogCommentRecord[]>()
    .exec();

/**
 * Returns paginated comments, newest first, with optional status/slug
 * filters (admin endpoint).
 */
export const findBlogComments = async (
  filters: FindBlogCommentsFilters
): Promise<{
  data: BlogCommentRecord[];
  totalItems: number;
  totalPages: number;
}> => {
  const { blogSlug, status, page = 1, pageSize = 20 } = filters;

  const query: Partial<Pick<BlogComment, 'blogSlug' | 'status'>> = {};
  if (blogSlug) query.blogSlug = blogSlug;
  if (status) query.status = status;

  const [totalItems, data] = await Promise.all([
    BlogCommentModel.countDocuments(query),
    BlogCommentModel.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean<BlogCommentRecord[]>()
      .exec(),
  ]);

  return {
    data,
    totalItems,
    totalPages: Math.ceil(totalItems / pageSize) || 1,
  };
};

/**
 * Returns the comments with the given ids (used to show reply context).
 */
export const getBlogCommentsByIds = async (
  commentIds: string[]
): Promise<BlogCommentRecord[]> =>
  commentIds.length === 0
    ? []
    : BlogCommentModel.find({ _id: { $in: commentIds } })
        .lean<BlogCommentRecord[]>()
        .exec();

/**
 * Updates the moderation status of a single comment.
 *
 * @throws BLOG_COMMENT_NOT_FOUND when it does not exist.
 */
export const updateBlogCommentStatus = async (
  commentId: string,
  status: BlogCommentStatus
): Promise<BlogCommentRecord> => {
  const comment = await BlogCommentModel.findByIdAndUpdate(
    commentId,
    { status },
    { new: true }
  )
    .lean<BlogCommentRecord>()
    .exec();

  if (!comment) {
    throw new GenericError('BLOG_COMMENT_NOT_FOUND', { commentId });
  }

  return comment;
};

/**
 * Likes an approved comment for a visitor, or removes the like when the
 * visitor already liked it. Each branch is a single conditional update, so
 * concurrent clicks can never count a visitor twice.
 *
 * @param commentId - The comment to like.
 * @param visitorHash - The visitor id hashed with {@link hashVisitorId}.
 * @throws BLOG_COMMENT_NOT_FOUND when the comment is missing or not approved.
 */
export const toggleBlogCommentLike = async (
  commentId: string,
  visitorHash: string
): Promise<BlogCommentLikeState> => {
  const likedComment = await BlogCommentModel.findOneAndUpdate(
    { _id: commentId, status: 'approved', likerIds: { $ne: visitorHash } },
    { $addToSet: { likerIds: visitorHash }, $inc: { likeCount: 1 } },
    { new: true, projection: { likeCount: 1 } }
  )
    .lean<{ likeCount: number }>()
    .exec();

  if (likedComment) {
    return { likeCount: likedComment.likeCount, isLiked: true };
  }

  const unlikedComment = await BlogCommentModel.findOneAndUpdate(
    { _id: commentId, status: 'approved', likerIds: visitorHash },
    { $pull: { likerIds: visitorHash }, $inc: { likeCount: -1 } },
    { new: true, projection: { likeCount: 1 } }
  )
    .lean<{ likeCount: number }>()
    .exec();

  if (!unlikedComment) {
    throw new GenericError('BLOG_COMMENT_NOT_FOUND', { commentId });
  }

  return { likeCount: Math.max(0, unlikedComment.likeCount), isLiked: false };
};

/**
 * Lists the ids of a comment and of every reply below it, parents first.
 *
 * @throws BLOG_COMMENT_NOT_FOUND when it does not exist.
 */
export const getThreadCommentIds = async (
  commentId: string
): Promise<Types.ObjectId[]> => {
  const exists = await BlogCommentModel.exists({ _id: commentId });

  if (!exists) {
    throw new GenericError('BLOG_COMMENT_NOT_FOUND', { commentId });
  }

  const threadIds: Types.ObjectId[] = [exists._id];
  let currentLevelIds: Types.ObjectId[] = [exists._id];

  // Walk the thread level by level to collect every descendant reply.
  while (currentLevelIds.length > 0) {
    const replies = await BlogCommentModel.find(
      { parentId: { $in: currentLevelIds } },
      { _id: 1 }
    )
      .lean<{ _id: Types.ObjectId }[]>()
      .exec();

    currentLevelIds = replies.map((reply) => reply._id);
    threadIds.push(...currentLevelIds);
  }

  return threadIds;
};

/**
 * Hard-deletes comments, see {@link getThreadCommentIds}.
 *
 * @returns The number of deleted comments.
 */
export const deleteBlogComments = async (
  commentIds: Types.ObjectId[]
): Promise<number> => {
  const result = await BlogCommentModel.deleteMany({
    _id: { $in: commentIds },
  });

  return result.deletedCount;
};
