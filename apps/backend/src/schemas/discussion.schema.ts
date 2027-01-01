import type { RenameId } from '@utils/mongoDB/types';
import { type Model, model, Schema } from 'mongoose';
import type { Discussion, DiscussionSchema } from '@/types/discussion.types';

export const discussionSchema = new Schema<DiscussionSchema>(
  {
    discussionId: {
      type: String,
      required: true,
      unique: true,
    },
    messages: [
      {
        role: {
          type: String,
          required: true,
          enum: ['user', 'assistant', 'system'],
        },
        content: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        relatedFiles: {
          type: [String],
        },
      },
    ],
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: false,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'project',
      required: false,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'organization',
      required: false,
    },
    title: {
      type: String,
      required: false,
    },
    type: {
      type: String,
      enum: ['doc', 'dashboard'],
      required: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    aiModel: {
      type: String,
      required: false,
    },
    tokenUsage: {
      inputTokens: { type: Number, default: 0 },
      outputTokens: { type: Number, default: 0 },
      totalTokens: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,

    toJSON: {
      virtuals: true, // keep the automatic `id` getter
      versionKey: false, // drop __v
      transform(_doc, ret: any) {
        const { _id, ...rest } = ret;
        return {
          ...rest,
          id: _id.toString(),
        };
      },
    },
    toObject: {
      virtuals: true,
      transform(_doc, ret: any) {
        const { _id, ...rest } = ret;
        return {
          ...rest,
          id: _id,
        };
      },
    },
  }
);

discussionSchema.index({ userId: 1, updatedAt: -1, _id: 1 });

export const DiscussionModel = model<RenameId<Discussion>, Model<Discussion>>(
  'discussion',
  discussionSchema
);
