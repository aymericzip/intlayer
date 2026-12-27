import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const { blogCommentModel } = vi.hoisted(() => ({
  blogCommentModel: {
    exists: vi.fn(),
    create: vi.fn(),
    find: vi.fn(),
    findOneAndUpdate: vi.fn(),
    deleteMany: vi.fn(),
  },
}));

vi.mock('@schemas/blogComment.schema', () => ({
  BlogCommentModel: blogCommentModel,
}));

const {
  createBlogComment,
  getThreadCommentIds,
  deleteBlogComments,
  hashVisitorId,
  toggleBlogCommentLike,
} = await import('./blogComment.service');

/** Mimics `Model.find(...).lean().exec()` resolving to `result`. */
const findResult = <Result>(result: Result) => ({
  lean: () => ({ exec: () => Promise.resolve(result) }),
});

const newComment = {
  blogSlug: 'what-is-i18n',
  authorName: 'Jane',
  authorEmail: 'jane@example.com',
  content: 'Hello',
};

beforeEach(() => {
  vi.resetAllMocks();
  blogCommentModel.create.mockImplementation(async (data: object) => ({
    toObject: () => data,
  }));
});

describe('createBlogComment', () => {
  it('creates a top-level comment as pending', async () => {
    const created = await createBlogComment(newComment);

    expect(blogCommentModel.exists).not.toHaveBeenCalled();
    expect(created).toMatchObject({
      ...newComment,
      parentId: null,
      status: 'pending',
      isAdminReply: false,
    });
  });

  it('accepts a reply to an approved comment of the same post', async () => {
    const parentId = new Types.ObjectId().toString();
    blogCommentModel.exists.mockResolvedValue({ _id: parentId });

    const created = await createBlogComment({ ...newComment, parentId });

    expect(blogCommentModel.exists).toHaveBeenCalledWith({
      _id: parentId,
      blogSlug: 'what-is-i18n',
      status: 'approved',
    });
    expect(created).toMatchObject({ parentId, status: 'pending' });
  });

  it('refuses a reply to a hidden, pending or foreign comment', async () => {
    blogCommentModel.exists.mockResolvedValue(null);

    await expect(
      createBlogComment({
        ...newComment,
        parentId: new Types.ObjectId().toString(),
      })
    ).rejects.toThrow();
    expect(blogCommentModel.create).not.toHaveBeenCalled();
  });
});

describe('deleting a thread', () => {
  it('lists then deletes the comment and every reply below it', async () => {
    const rootId = new Types.ObjectId();
    const replyId = new Types.ObjectId();
    const nestedReplyId = new Types.ObjectId();

    blogCommentModel.exists.mockResolvedValue({ _id: rootId });
    blogCommentModel.find
      .mockReturnValueOnce(findResult([{ _id: replyId }]))
      .mockReturnValueOnce(findResult([{ _id: nestedReplyId }]))
      .mockReturnValueOnce(findResult([]));
    blogCommentModel.deleteMany.mockResolvedValue({ deletedCount: 3 });

    const commentIds = await getThreadCommentIds(rootId.toString());
    const deletedCount = await deleteBlogComments(commentIds);

    expect(blogCommentModel.deleteMany).toHaveBeenCalledWith({
      _id: { $in: [rootId, replyId, nestedReplyId] },
    });
    expect(deletedCount).toBe(3);
  });

  it('throws when the comment does not exist', async () => {
    blogCommentModel.exists.mockResolvedValue(null);

    await expect(
      getThreadCommentIds(new Types.ObjectId().toString())
    ).rejects.toThrow();
    expect(blogCommentModel.deleteMany).not.toHaveBeenCalled();
  });
});

describe('toggleBlogCommentLike', () => {
  const commentId = new Types.ObjectId().toString();
  const visitorHash = hashVisitorId('5f0c3e8e-3c2b-4d0e-9a4c-0b6f3a1d2e7f');

  it('never stores the raw visitor id', () => {
    expect(visitorHash).toMatch(/^[a-f0-9]{64}$/);
    expect(visitorHash).not.toContain('5f0c3e8e');
  });

  it('likes a comment the visitor has not liked yet', async () => {
    blogCommentModel.findOneAndUpdate.mockReturnValueOnce(
      findResult({ likeCount: 4 })
    );

    await expect(
      toggleBlogCommentLike(commentId, visitorHash)
    ).resolves.toEqual({ likeCount: 4, isLiked: true });
    expect(blogCommentModel.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: commentId, status: 'approved', likerIds: { $ne: visitorHash } },
      { $addToSet: { likerIds: visitorHash }, $inc: { likeCount: 1 } },
      expect.anything()
    );
  });

  it('removes the like when the visitor already liked it', async () => {
    blogCommentModel.findOneAndUpdate
      .mockReturnValueOnce(findResult(null))
      .mockReturnValueOnce(findResult({ likeCount: 3 }));

    await expect(
      toggleBlogCommentLike(commentId, visitorHash)
    ).resolves.toEqual({ likeCount: 3, isLiked: false });
    expect(blogCommentModel.findOneAndUpdate).toHaveBeenLastCalledWith(
      { _id: commentId, status: 'approved', likerIds: visitorHash },
      { $pull: { likerIds: visitorHash }, $inc: { likeCount: -1 } },
      expect.anything()
    );
  });

  it('throws when the comment is missing or not approved', async () => {
    blogCommentModel.findOneAndUpdate.mockReturnValue(findResult(null));

    await expect(
      toggleBlogCommentLike(commentId, visitorHash)
    ).rejects.toThrow();
  });
});
