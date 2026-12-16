/**
 * `@intlayer/db/schema`: helpers for `intlayer.config.ts`, the CLI and
 * migration files. Requires zod 4 (peer dependency).
 */
export type {
  OnDeleteAction,
  ReferenceOptions,
  TranslatableFormat,
  TranslatableOptions,
} from '../core/fieldMetadata';
export { hasSchemaErrors, type SchemaIssue } from '../core/schemaIssues';
export type { TableDefinition } from '../core/tableDefinition';
export { type TransformStep, transform } from '../core/transformSteps';
export * from './defineMigration';
export { type IdSchema, id, translatable } from './metadata';
export * from './prepareDatabaseTables';
export * from './serializeTableSchema';
