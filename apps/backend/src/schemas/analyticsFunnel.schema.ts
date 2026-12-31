import { FUNNEL_NAME_MAX_LENGTH } from '@intlayer/backend-contract/analytics';
import type { RenameId } from '@utils/mongoDB/types';
import { type Model, model, Schema } from 'mongoose';
import type {
  AnalyticsFunnelModelType,
  AnalyticsFunnelSchema,
  AnalyticsJourney,
  AnalyticsJourneySchema,
} from '@/types/analytics.types';

/**
 * Retention of the visits read by the funnels — 91 days, for the 90-day window
 * plus the late flushes.
 */
const JOURNEY_TTL_SECONDS = 91 * 24 * 60 * 60;

/**
 * Ordered pages and goals of one anonymous visit. The daily counters cannot
 * tell which visits went through several steps, so the funnels read these.
 */
export const analyticsJourneySchema = new Schema<AnalyticsJourneySchema>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'project',
      required: true,
    },
    sessionHash: { type: String, required: true },
    country: { type: String, default: 'ZZ' },
    profile: { type: String },
    isSignedIn: { type: Boolean },
    session: { type: Schema.Types.Mixed },
    startedAt: { type: Date, required: true },
    steps: {
      type: [
        new Schema(
          {
            type: { type: String, enum: ['page', 'goal'], required: true },
            value: { type: String, required: true },
            locale: { type: String },
            domain: { type: String },
            at: { type: Date, required: true },
            amount: { type: Number },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true }
);

// One document per visit, so upserts append to it.
analyticsJourneySchema.index(
  { projectId: 1, sessionHash: 1 },
  { unique: true }
);
// Funnel reads: latest visits of a project over a window.
analyticsJourneySchema.index({ projectId: 1, startedAt: -1 });
// TTL cleanup of old visits.
analyticsJourneySchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: JOURNEY_TTL_SECONDS }
);

export const AnalyticsJourneyModel = model<RenameId<AnalyticsJourney>>(
  'analyticsJourney',
  analyticsJourneySchema
) as unknown as Model<AnalyticsJourney>;

/** Funnels saved by the members of a project. */
export const analyticsFunnelSchema = new Schema<AnalyticsFunnelSchema>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    name: { type: String, required: true, maxlength: FUNNEL_NAME_MAX_LENGTH },
    // Validated by the contract of the routes
    steps: { type: Schema.Types.Mixed, required: true },
    creatorId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const AnalyticsFunnelModel = model<
  AnalyticsFunnelSchema,
  AnalyticsFunnelModelType
>('analyticsFunnel', analyticsFunnelSchema);
