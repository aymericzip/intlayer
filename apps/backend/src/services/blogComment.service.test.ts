import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { blogCommentModel } = vi.hoisted(() => ({
  blogCommentModel: {
    exists: vi.fn(),
    create: vi.fn(),
    find: vi.fn(),
    deleteMany: vi.fn(),
  },
}));

vi.mock('@schemas/blogComment.schema', () => ({
  BlogCommentModel: blogCommentModel,
}));

const { createBlogComment, deleteBlogComment } =
  await import('./blogComment.service');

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

describe('deleteBlogComment', () => {
  it('deletes the comment and every reply below it', async () => {
    const rootId = new Types.ObjectId();
    const replyId = new Types.ObjectId();
    const nestedReplyId = new Types.ObjectId();

    blogCommentModel.exists.mockResolvedValue({ _id: rootId });
    blogCommentModel.find
      .mockReturnValueOnce(findResult([{ _id: replyId }]))
      .mockReturnValueOnce(findResult([{ _id: nestedReplyId }]))
      .mockReturnValueOnce(findResult([]));
    blogCommentModel.deleteMany.mockResolvedValue({ deletedCount: 3 });

    const deletedCount = await deleteBlogComment(rootId.toString());

    expect(blogCommentModel.deleteMany).toHaveBeenCalledWith({
      _id: { $in: [rootId, replyId, nestedReplyId] },
    });
    expect(deletedCount).toBe(3);
  });

  it('throws when the comment does not exist', async () => {
    blogCommentModel.exists.mockResolvedValue(null);

    await expect(
      deleteBlogComment(new Types.ObjectId().toString())
    ).rejects.toThrow();
    expect(blogCommentModel.deleteMany).not.toHaveBeenCalled();
  });
});
