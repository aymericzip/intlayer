import type { RenameId } from '@utils/mongoDB/types';
import { type Model, model, Schema } from 'mongoose';
import type {
  AnalyticsTeamDevice,
  AnalyticsTeamDeviceSchema,
} from '@/types/analytics.types';

/** A device is forgotten 30 days after its member last opened Studio with it. */
const TEAM_DEVICE_TTL_SECONDS = 30 * 24 * 60 * 60;

/**
 * Devices the members of the projects open Studio with, hashed. Only members
 * are stored: the hashes of the visitors are compared, then dropped.
 */
export const analyticsTeamDeviceSchema = new Schema<AnalyticsTeamDeviceSchema>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    networkHash: { type: String, required: true },
    deviceHash: { type: String, required: true },
    lastSeenAt: { type: Date, required: true },
  },
  { timestamps: true }
);

analyticsTeamDeviceSchema.index({ userId: 1, deviceHash: 1 }, { unique: true });
analyticsTeamDeviceSchema.index({ networkHash: 1 });
analyticsTeamDeviceSchema.index(
  { lastSeenAt: 1 },
  { expireAfterSeconds: TEAM_DEVICE_TTL_SECONDS }
);

export const AnalyticsTeamDeviceModel = model<RenameId<AnalyticsTeamDevice>>(
  'analyticsTeamDevice',
  analyticsTeamDeviceSchema
) as unknown as Model<AnalyticsTeamDevice>;
