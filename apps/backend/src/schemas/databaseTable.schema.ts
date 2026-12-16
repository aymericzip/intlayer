import { model, Schema } from 'mongoose';
import type {
  DatabaseActor,
  DatabaseTableDocument,
  DatabaseTableVersionDocument,
} from '@/types/database.types';

/** Author of a push or of a write (spec §10.2.5). */
export const databaseActorSchema = new Schema<DatabaseActor>(
  {
    kind: {
      type: String,
      enum: ['user', 'accessKey', 'endUser', 'autoFill', 'migration'],
      required: true,
    },
    id: { type: String, required: true },
  },
  { _id: false }
);

const databaseTableSchema = new Schema<DatabaseTableDocument>(
  {
    organizationId: { type: Schema.Types.ObjectId, required: true },
    projectId: { type: Schema.Types.ObjectId, required: true },
    environmentId: { type: Schema.Types.ObjectId, default: null },
    name: { type: String, required: true },
    description: { type: String },
    jsonSchema: { type: Schema.Types.Mixed, required: true },
    schemaHash: { type: String, required: true },
    version: { type: Number, required: true },
    options: { type: Schema.Types.Mixed, required: true },
    status: {
      type: String,
      enum: ['active', 'archived', 'migrating'],
      default: 'active',
    },
    storage: {
      type: String,
      enum: ['shared', 'dedicated', 'migrating'],
      default: 'shared',
    },
    recordCount: { type: Number, default: 0 },
    storageBytes: { type: Number, default: 0 },
    lastPushedAt: { type: Date },
    lastPushedBy: { type: databaseActorSchema },
    previousVersion: {
      type: new Schema(
        {
          version: { type: Number, required: true },
          schemaHash: { type: String },
          servedUntil: { type: Date, required: true },
          forwardSteps: { type: [Schema.Types.Mixed], default: undefined },
          inverseSteps: { type: [Schema.Types.Mixed], default: undefined },
          isInvertible: { type: Boolean, default: false },
        },
        { _id: false }
      ),
      default: null,
    },
    migrationId: { type: Schema.Types.ObjectId, default: null },
  },
  { timestamps: true, minimize: false, collection: 'database_tables' }
);

databaseTableSchema.index(
  { projectId: 1, environmentId: 1, name: 1 },
  { unique: true }
);
databaseTableSchema.index({ organizationId: 1 });

/** `database_tables`: one entry per table, project and environment (spec §6.2). */
export const DatabaseTableModel = model<DatabaseTableDocument>(
  'database_table',
  databaseTableSchema
);

const databaseTableVersionSchema = new Schema<DatabaseTableVersionDocument>(
  {
    projectId: { type: Schema.Types.ObjectId, required: true },
    environmentId: { type: Schema.Types.ObjectId, default: null },
    table: { type: String, required: true },
    version: { type: Number, required: true },
    schemaHash: { type: String, required: true },
    jsonSchema: { type: Schema.Types.Mixed, required: true },
    options: { type: Schema.Types.Mixed, required: true },
    createdBy: { type: databaseActorSchema },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    minimize: false,
    collection: 'database_table_versions',
  }
);

databaseTableVersionSchema.index(
  { projectId: 1, environmentId: 1, table: 1, version: -1 },
  { unique: true }
);

/** `database_table_versions`: schema history of each table (spec §6.2). */
export const DatabaseTableVersionModel = model<DatabaseTableVersionDocument>(
  'database_table_version',
  databaseTableVersionSchema
);
