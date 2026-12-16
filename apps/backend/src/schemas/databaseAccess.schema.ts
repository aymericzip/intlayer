import { model, Schema } from 'mongoose';
import type {
  DatabaseAuthDocument,
  DatabasePublicTokenDocument,
  DatabaseStorageUsageDocument,
} from '@/types/database.types';

const databasePublicTokenSchema = new Schema<DatabasePublicTokenDocument>(
  {
    projectId: { type: Schema.Types.ObjectId, required: true },
    environmentId: { type: Schema.Types.ObjectId, default: null },
    token: { type: String, required: true },
  },
  { timestamps: true, collection: 'database_public_tokens' }
);

databasePublicTokenSchema.index(
  { projectId: 1, environmentId: 1 },
  { unique: true }
);
databasePublicTokenSchema.index({ token: 1 }, { unique: true });

/** `database_public_tokens`: the public token of each environment (spec §10.2.6). */
export const DatabasePublicTokenModel = model<DatabasePublicTokenDocument>(
  'database_public_token',
  databasePublicTokenSchema
);

const databaseStorageUsageSchema = new Schema<DatabaseStorageUsageDocument>(
  {
    organizationId: { type: Schema.Types.ObjectId, required: true },
    usedBytes: { type: Number, default: 0 },
    assetsBytes: { type: Number, default: 0 },
    alertLevel: { type: Number, default: 0 },
    reconciledAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'database_storage_usage' }
);

databaseStorageUsageSchema.index({ organizationId: 1 }, { unique: true });

/** `database_storage_usage`: bytes used by each organization (spec §6.6). */
export const DatabaseStorageUsageModel = model<DatabaseStorageUsageDocument>(
  'database_storage_usage',
  databaseStorageUsageSchema
);

const databaseAuthSchema = new Schema<DatabaseAuthDocument>(
  {
    projectId: { type: Schema.Types.ObjectId, required: true },
    environmentId: { type: Schema.Types.ObjectId, default: null },
    jwt: {
      type: [
        new Schema(
          {
            jwksURL: { type: String, required: true },
            issuer: { type: String, required: true },
            audience: { type: String, required: true },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true, collection: 'database_auth' }
);

databaseAuthSchema.index({ projectId: 1, environmentId: 1 }, { unique: true });

/** `database_auth`: `database.auth` of each environment, pushed with the tables (spec §9.7). */
export const DatabaseAuthModel = model<DatabaseAuthDocument>(
  'database_auth',
  databaseAuthSchema
);
