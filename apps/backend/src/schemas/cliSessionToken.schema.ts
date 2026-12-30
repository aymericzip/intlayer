import {
  CLI_SESSION_SCOPES,
  type CliSessionScope,
} from '@intlayer/backend-contract/cliSessionToken';
import type { Types } from 'mongoose';
import { type Model, model, Schema } from 'mongoose';

export type CliSessionToken = {
  token: string;
  userId: Types.ObjectId;
  /** Missing on the tokens issued before scopes: `user`. */
  scope?: CliSessionScope;
  organizationId: string;
  /** null until a project is selected (ex: after switching organization). */
  projectId: string | null;
  /** null = production (default environment). */
  environmentId?: string | null;
  expiresAt: Date;
};

export const cliSessionTokenSchema = new Schema<CliSessionToken>(
  {
    token: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    scope: { type: String, enum: CLI_SESSION_SCOPES, default: 'user' },
    organizationId: { type: String, required: true },
    projectId: { type: String, default: null },
    environmentId: { type: String, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// Auto-delete expired tokens via MongoDB TTL
cliSessionTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const CliSessionTokenModel = model<
  CliSessionToken,
  Model<CliSessionToken>
>('cliSessionToken', cliSessionTokenSchema);
