import type { RenameId } from '@utils/mongoDB/types';
import type { Document, Model, ObjectIdToString, Types } from 'mongoose';

/**
 * Moderation status. `rejected` is shown as "hidden" in the UIs: a hidden
 * comment can be validated again later.
 */
export type BlogCommentStatus = 'pending' | 'approved' | 'rejected';

export type BlogComment = {
  id: Types.ObjectId;
  blogSlug: string;
  /** Comment this one replies to; `null` / absent for a top-level comment. */
  parentId: Types.ObjectId | null;
  authorName: string;
  authorEmail: string;
  content: string;
  status: BlogCommentStatus;
  /** Reply written by an Intlayer admin from the moderation dashboard. */
  isAdminReply: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type BlogCommentAPI = ObjectIdToString<BlogComment>;

/**
 * Public-facing comment API — strips authorEmail for non-admin consumers.
 */
export type BlogCommentPublicAPI = Omit<BlogCommentAPI, 'authorEmail'>;

export type BlogCommentSchema = RenameId<BlogComment>;
export type BlogCommentModelType = Model<BlogComment>;
export type BlogCommentDocument = Document<unknown, {}, BlogComment> &
  BlogComment;
