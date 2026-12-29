import { type Model, model, Schema, type Types } from 'mongoose';

/** Sensitive action of an admin on the account of a user. */
export type AdminAction = {
  action: 'revokeUserSessions' | 'deleteUserAccount';
  adminId: Types.ObjectId;
  /** Copied, as the ids alone say nothing once the accounts are deleted. */
  adminEmail: string;
  targetUserId: Types.ObjectId;
  targetEmail: string;
  reason: string;
  /** Workspaces to delete with the account. */
  organizationIds: Types.ObjectId[];
  /** Stays `started` when the server stops halfway. */
  status: 'started' | 'completed' | 'failed';
  errorMessage?: string;
};

const adminActionSchema = new Schema<AdminAction>(
  {
    action: {
      type: String,
      enum: ['revokeUserSessions', 'deleteUserAccount'],
      required: true,
    },
    adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    adminEmail: { type: String, required: true },
    targetUserId: { type: Schema.Types.ObjectId, required: true, index: true },
    targetEmail: { type: String, required: true },
    reason: { type: String, required: true },
    organizationIds: { type: [Schema.Types.ObjectId], default: [] },
    status: {
      type: String,
      enum: ['started', 'completed', 'failed'],
      default: 'started',
    },
    errorMessage: { type: String, required: false },
  },
  { timestamps: true }
);

export const AdminActionModel = model<AdminAction, Model<AdminAction>>(
  'adminAction',
  adminActionSchema
);
