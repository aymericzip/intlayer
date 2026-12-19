import type { RenameId } from '@utils/mongoDB/types';
import { type Model, model, Schema } from 'mongoose';
import type {
  AnalyticsExperimentGoal,
  AnalyticsExperimentGoalSchema,
  AnalyticsExperimentParticipant,
  AnalyticsExperimentParticipantSchema,
} from '@/types/analytics.types';

/** Retention of the experiment participants and goals: 400 days. */
const EXPERIMENT_TTL_SECONDS = 400 * 24 * 60 * 60;

const analyticsExperimentParticipantSchema =
  new Schema<AnalyticsExperimentParticipantSchema>(
    {
      projectId: {
        type: Schema.Types.ObjectId,
        ref: 'project',
        required: true,
      },
      experimentKey: { type: String, required: true },
      visitorHash: { type: String, required: true },
      variant: { type: String, required: true },
      locale: { type: String },
      firstExposedAt: { type: Date, required: true },
    },
    { timestamps: true }
  );

// One participation per project + experiment + visitor
analyticsExperimentParticipantSchema.index(
  { projectId: 1, experimentKey: 1, visitorHash: 1 },
  { unique: true }
);
// Experiments of a visitor, to attribute a goal
analyticsExperimentParticipantSchema.index({ projectId: 1, visitorHash: 1 });
analyticsExperimentParticipantSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: EXPERIMENT_TTL_SECONDS }
);

export const AnalyticsExperimentParticipantModel = model<
  RenameId<AnalyticsExperimentParticipant>
>(
  'analyticsExperimentParticipant',
  analyticsExperimentParticipantSchema
) as unknown as Model<AnalyticsExperimentParticipant>;

const analyticsExperimentGoalSchema = new Schema<AnalyticsExperimentGoalSchema>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'project', required: true },
    experimentKey: { type: String, required: true },
    visitorHash: { type: String, required: true },
    variant: { type: String, required: true },
    locale: { type: String },
    kind: { type: String, enum: ['event', 'page'], required: true },
    name: { type: String, required: true },
    firstReachedAt: { type: Date, required: true },
    count: { type: Number, default: 0 },
    valueSum: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// One document per participant and goal
analyticsExperimentGoalSchema.index(
  { projectId: 1, experimentKey: 1, visitorHash: 1, kind: 1, name: 1 },
  { unique: true }
);
// Results of a goal
analyticsExperimentGoalSchema.index({
  projectId: 1,
  experimentKey: 1,
  kind: 1,
  name: 1,
});
analyticsExperimentGoalSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: EXPERIMENT_TTL_SECONDS }
);

export const AnalyticsExperimentGoalModel = model<
  RenameId<AnalyticsExperimentGoal>
>(
  'analyticsExperimentGoal',
  analyticsExperimentGoalSchema
) as unknown as Model<AnalyticsExperimentGoal>;
