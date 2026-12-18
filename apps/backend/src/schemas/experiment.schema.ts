import { FLAG_KEY_MAX_LENGTH } from '@intlayer/types/flag';
import { model, Schema } from 'mongoose';
import type {
  ExperimentModelType,
  ExperimentSchema,
} from '@/types/experiment.types';

const audienceSchema = new Schema(
  {
    locales: { type: [String], default: undefined },
    countries: { type: [String], default: undefined },
    urlPatterns: { type: [String], default: undefined },
    devices: { type: [String], default: undefined },
  },
  { _id: false }
);

export const experimentSchema = new Schema<ExperimentSchema>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    environmentId: { type: Schema.Types.ObjectId, default: null },
    key: { type: String, required: true, maxlength: FLAG_KEY_MAX_LENGTH },
    name: { type: String, required: true, maxlength: 200 },
    hypothesis: { type: String, maxlength: 2000 },
    flagKey: { type: String, required: true },
    status: {
      type: String,
      enum: ['draft', 'running', 'paused', 'completed', 'archived'],
      default: 'draft',
    },
    arms: {
      type: [
        new Schema(
          {
            // boolean | string: validated against the flag by the service
            value: { type: Schema.Types.Mixed, required: true },
            weight: { type: Number, required: true },
            isControl: { type: Boolean, default: false },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    audience: { type: audienceSchema, default: undefined },
    allocation: { type: Number, default: 1 },
    layer: { type: String },
    goals: {
      type: [
        new Schema(
          {
            key: { type: String, required: true },
            kind: { type: String, enum: ['event', 'page'], required: true },
            urlPattern: { type: String },
            metric: {
              type: String,
              enum: ['conversion', 'value'],
              default: 'conversion',
            },
            isPrimary: { type: Boolean, default: false },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    minimumDetectableEffect: { type: Number, default: 0.1 },
    maxDurationDays: { type: Number },
    startedAt: { type: Date },
    pausedAt: { type: Date },
    completedAt: { type: Date },
    winnerValue: { type: Schema.Types.Mixed },
    promotion: {
      type: new Schema(
        { liveAt: { type: Date }, contentAt: { type: Date } },
        { _id: false }
      ),
      default: undefined,
    },
    contentRevisionsAtStart: { type: Schema.Types.Mixed, default: {} },
    history: {
      type: [
        new Schema(
          {
            id: { type: String, required: true },
            at: { type: Date, required: true },
            userId: { type: String },
            kind: {
              type: String,
              enum: ['status', 'weights', 'allocation', 'content', 'promotion'],
              required: true,
            },
            from: { type: String },
            to: { type: String },
            target: { type: String },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    creatorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
    // `contentRevisionsAtStart` is keyed by target names, which may hold dots
    minimize: false,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret: any) {
        const { _id, ...rest } = ret;
        return { ...rest, id: _id.toString() };
      },
    },
    toObject: {
      virtuals: true,
      transform(_doc, ret: any) {
        const { _id, ...rest } = ret;
        return { ...rest, id: _id };
      },
    },
  }
);

// One experiment per key and environment of a project
experimentSchema.index(
  { projectId: 1, environmentId: 1, key: 1 },
  { unique: true }
);
// Running experiment of a flag
experimentSchema.index({
  projectId: 1,
  environmentId: 1,
  flagKey: 1,
  status: 1,
});

export const ExperimentModel = model<ExperimentSchema, ExperimentModelType>(
  'experiment',
  experimentSchema
);
