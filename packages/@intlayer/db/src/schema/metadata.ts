import { type ZodString, type ZodType, z } from 'zod';
import {
  INTLAYER_METADATA_KEY,
  type ReferenceMetadata,
  type ReferenceOptions,
  type TranslatableMetadata,
  type TranslatableOptions,
} from '../core/fieldMetadata';
import type { Id } from '../core/ids';

/** Zod schema of a reference: a string at runtime, an `Id<TableName>` in types. */
export type IdSchema<TableName extends string> = ZodType<Id<TableName>, string>;

/** Internal definition of a zod schema, read without depending on zod types. */
type ZodDefinitionCarrier = { _zod?: { def?: { type?: string } } };

/**
 * Marks a string field as multilingual: stored as one value per locale and
 * translated by Auto-fill.
 *
 * Fields are monolingual by default. Wrap only what must differ per locale, so
 * slugs, emails or ids are never sent to the AI.
 *
 * @example
 * ```ts
 * title: translatable(z.string().max(120)),
 * content: translatable(z.string(), { format: 'markdown' }),
 * slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
 * ```
 *
 * @param schema - A `z.string()` schema, with its checks (`max`, `regex`…).
 * @param options - Editor format and Auto-fill opt-out.
 * @returns The same schema, carrying the translatable metadata.
 */
export const translatable = <Schema extends ZodString>(
  schema: Schema,
  options: TranslatableOptions = {}
): Schema => {
  const schemaType = (schema as ZodDefinitionCarrier)._zod?.def?.type;

  if (schemaType !== 'string') {
    throw new TypeError(
      `translatable() only accepts z.string() schemas, received "${schemaType}". ` +
        'Apply .optional() or .nullable() after translatable().'
    );
  }

  const metadata: TranslatableMetadata = {
    translatable: true,
    ...(options.format ? { format: options.format } : {}),
    ...(options.autoFill === false ? { autoFill: false } : {}),
  };

  return schema.meta({
    ...(schema.meta() ?? {}),
    [INTLAYER_METADATA_KEY]: metadata,
  }) as Schema;
};

/**
 * Declares a reference to a record of another table (or of the same table).
 *
 * The backend checks that the referenced record exists on every write, and
 * applies `onDelete` when it is deleted. `include` loads it in the same
 * request.
 *
 * @example
 * ```ts
 * authorId: id('author'),                                  // restrict
 * postId: id('blogPost', { onDelete: 'cascade' }),
 * tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20),
 * ```
 *
 * @param table - Name of the referenced table, as declared in `schemas`.
 * @param options - `onDelete` behavior.
 * @returns A string schema typed as `Id<table>`.
 */
export const id = <TableName extends string>(
  table: TableName,
  options: ReferenceOptions = {}
): IdSchema<TableName> => {
  const metadata: ReferenceMetadata = {
    ref: table,
    onDelete: options.onDelete ?? 'restrict',
  };

  return z
    .string()
    .min(1)
    .meta({
      [INTLAYER_METADATA_KEY]: metadata,
    }) as unknown as IdSchema<TableName>;
};
