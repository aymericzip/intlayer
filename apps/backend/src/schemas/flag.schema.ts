import { FLAG_KEY_MAX_LENGTH } from '@intlayer/types/flag';
import { model, Schema } from 'mongoose';
import type { FlagModelType, FlagSchema } from '@/types/flag.types';

export const flagSchema = new Schema<FlagSchema>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    environmentId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    key: {
      type: String,
      required: true,
      maxlength: FLAG_KEY_MAX_LENGTH,
    },
    type: {
      type: String,
      enum: ['boolean', 'string'],
      required: true,
    },
    values: {
      type: [String],
      default: undefined,
    },
    // boolean | string: validated against the declaration by the service
    defaultValue: {
      type: Schema.Types.Mixed,
      required: true,
    },
    value: {
      type: Schema.Types.Mixed,
      required: true,
    },
    description: {
      type: String,
    },
    kind: {
      type: String,
      enum: ['code', 'content'],
      default: 'code',
    },
    content: {
      type: new Schema(
        {
          dictionaries: { type: [String], default: [] },
          tables: { type: [String], default: [] },
        },
        { _id: false }
      ),
      default: undefined,
    },
    // Target, rollout and experiment rules: validated by the service
    rules: {
      type: Schema.Types.Mixed,
      default: () => [],
    },
    revision: {
      type: Number,
      default: 0,
    },
    isDeclared: {
      type: Boolean,
      default: true,
    },
    creatorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updaterId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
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

// One flag per key and environment of a project
flagSchema.index({ projectId: 1, environmentId: 1, key: 1 }, { unique: true });

export const FlagModel = model<FlagSchema, FlagModelType>('flag', flagSchema);
