import { model, Schema } from 'mongoose';
import type {
  DatabaseJobDocument,
  DatabaseMigrationDocument,
  DatabaseRecordFailure,
} from '@/types/database.types';
import { databaseActorSchema } from './databaseTable.schema';

const recordFailureSchema = new Schema<DatabaseRecordFailure>(
  {
    recordId: { type: String },
    table: { type: String },
    locale: { type: String },
    reason: { type: String, required: true },
  },
  { _id: false }
);

const databaseJobSchema = new Schema<DatabaseJobDocument>(
  {
    projectId: { type: Schema.Types.ObjectId, required: true },
    environmentId: { type: Schema.Types.ObjectId, default: null },
    type: {
      type: String,
      enum: [
        'translate',
        'import',
        'promoteTableVariant',
        'deleteTableVariant',
        'migrateEnvironment',
      ],
      required: true,
    },
    table: { type: String },
    status: {
      type: String,
      enum: ['queued', 'running', 'paused', 'done', 'failed', 'cancelled'],
      default: 'queued',
    },
    processed: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    progressByLocale: { type: Schema.Types.Mixed },
    input: { type: Schema.Types.Mixed },
    failures: { type: [recordFailureSchema], default: [] },
    report: { type: Schema.Types.Mixed },
    createdBy: { type: databaseActorSchema },
  },
  { timestamps: true, collection: 'database_jobs' }
);

databaseJobSchema.index({ projectId: 1, environmentId: 1, createdAt: -1 });
// Changes read by the events stream (`GET /api/database/events`)
databaseJobSchema.index({ projectId: 1, environmentId: 1, updatedAt: 1 });

/** `database_jobs`: background jobs (translation, import, end of an A/B test). */
export const DatabaseJobModel = model<DatabaseJobDocument>(
  'database_job',
  databaseJobSchema
);

const databaseMigrationSchema = new Schema<DatabaseMigrationDocument>(
  {
    projectId: { type: Schema.Types.ObjectId, required: true },
    environmentId: { type: Schema.Types.ObjectId, default: null },
    table: { type: String, required: true },
    fromVersion: { type: Number, required: true },
    toVersion: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'running', 'paused', 'done', 'failed'],
      default: 'pending',
    },
    migrationId: { type: String },
    kind: { type: String, enum: ['steps', 'function'], default: 'steps' },
    description: { type: String },
    checksum: { type: String },
    steps: { type: [{ type: Schema.Types.Mixed }], default: undefined },
    force: { type: Boolean, default: false },
    lastRecordId: { type: Schema.Types.ObjectId, default: null },
    appliedAt: { type: Date, default: null },
    createdBy: { type: databaseActorSchema },
    processed: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    failures: { type: [recordFailureSchema], default: [] },
  },
  { timestamps: true, collection: 'database_migrations' }
);

databaseMigrationSchema.index({ projectId: 1, environmentId: 1, table: 1 });
databaseMigrationSchema.index({ projectId: 1, environmentId: 1, updatedAt: 1 });
databaseMigrationSchema.index({
  projectId: 1,
  environmentId: 1,
  migrationId: 1,
});

/** `database_migrations`: schema migrations of each environment (spec §5.6). */
export const DatabaseMigrationModel = model<DatabaseMigrationDocument>(
  'database_migration',
  databaseMigrationSchema
);
