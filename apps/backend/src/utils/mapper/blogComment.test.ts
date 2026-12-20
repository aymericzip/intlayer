import { describe, expect, it } from 'bun:test';
import { Types } from 'mongoose';
import { mapBlogCommentToAPI, mapBlogCommentToPublicAPI } from './blogComment';

const commentId = new Types.ObjectId();
const parentId = new Types.ObjectId();
const createdAt = new Date('2026-12-01T10:00:00.000Z');

/** Comment as returned by `.lean()`: `_id`, ObjectIds and Dates, no toJSON. */
const leanComment = {
  _id: commentId,
  blogSlug: 'l10n-platform-alternative/crowdin',
  parentId,
  authorName: 'Jane',
  authorEmail: 'jane@example.com',
  content: 'Nice post',
  status: 'approved' as const,
  isAdminReply: false,
  likeCount: 2,
  likerIds: ['visitor-hash'],
  createdAt,
  updatedAt: createdAt,
};

describe('mapBlogCommentToAPI', () => {
  it('maps a lean comment to string ids and ISO dates', () => {
    expect(mapBlogCommentToAPI(leanComment)).toEqual({
      id: commentId.toString(),
      blogSlug: 'l10n-platform-alternative/crowdin',
      parentId: parentId.toString(),
      authorName: 'Jane',
      authorEmail: 'jane@example.com',
      content: 'Nice post',
      status: 'approved',
      isAdminReply: false,
      likeCount: 2,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    });
  });

  it('defaults the fields missing on comments stored before replies', () => {
    const {
      parentId: _parentId,
      isAdminReply: _isAdminReply,
      ...legacy
    } = leanComment;

    const mapped = mapBlogCommentToAPI(legacy as unknown as typeof leanComment);

    expect(mapped.parentId).toBeNull();
    expect(mapped.isAdminReply).toBe(false);
  });
});

describe('mapBlogCommentToPublicAPI', () => {
  it('strips the author email and the liker hashes', () => {
    const mapped = mapBlogCommentToPublicAPI(leanComment);

    expect(mapped).not.toHaveProperty('authorEmail');
    expect(mapped).not.toHaveProperty('likerIds');
    expect(mapped.authorName).toBe('Jane');
  });

  it('flags the comments liked by the requesting visitor', () => {
    expect(mapBlogCommentToPublicAPI(leanComment, 'visitor-hash').isLiked).toBe(
      true
    );
    expect(mapBlogCommentToPublicAPI(leanComment, 'other-hash').isLiked).toBe(
      false
    );
    expect(mapBlogCommentToPublicAPI(leanComment).isLiked).toBe(false);
  });
});
