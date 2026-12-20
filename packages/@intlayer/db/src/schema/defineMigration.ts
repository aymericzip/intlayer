import type { PlainObject } from '../core/paths';
import type { TransformStep } from '../core/transformSteps';

/** Fields shared by every migration. */
type MigrationBase = {
  /** Table migrated. */
  table: string;
  /** Shown in `intlayer db status` and in the CMS. */
  description?: string;
};

/**
 * Migration made of declarative steps, run by the backend in background
 * batches. Readable in its previous shape while every step is invertible
 * (spec §5.5.1, §5.5.2).
 */
export type DeclarativeMigration = MigrationBase & {
  steps: TransformStep[];
  up?: never;
};

/**
 * Migration written as a function, run by the CLI (`intlayer db migrate`) in
 * the user's environment, batch after batch through the API (spec §5.5.3).
 */
export type FunctionMigration<
  Before extends PlainObject = PlainObject,
  After extends PlainObject = PlainObject,
> = MigrationBase & {
  up: (record: Before) => After | Promise<After>;
  steps?: never;
};

/** Content of a migration file. */
export type MigrationDefinition = DeclarativeMigration | FunctionMigration;

/**
 * Declares a migration, in a file of `database.migrationsDir` (default
 * `./db/migrations`), ordered by its file name.
 *
 * @example
 * ```ts
 * // db/migrations/20261208_1430_item_title_to_object.ts
 * export default defineMigration({
 *   table: 'item',
 *   description: 'title becomes { text, emphasis }',
 *   steps: [transform.wrap('title', { into: 'text', defaults: { emphasis: false } })],
 * });
 * ```
 *
 * @param definition - Table, description, and steps or `up` function.
 * @returns The definition, typed.
 */
export const defineMigration = <Definition extends MigrationDefinition>(
  definition: Definition
): Definition => definition;
