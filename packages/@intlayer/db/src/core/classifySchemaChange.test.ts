import { describe, expect, it } from 'bun:test';
import type { DatabaseTableConfig } from '@intlayer/types/config';
import { type ZodType, z } from 'zod';
import { id, translatable } from '../schema/metadata';
import { serializeTableSchema } from '../schema/serializeTableSchema';
import { classifySchemaChange } from './classifySchemaChange';
import { normalizeTableOptions, type TableDefinition } from './tableDefinition';

/** Builds the definition of table `item`. */
const defineTable = async (
  schema: ZodType,
  config: DatabaseTableConfig = {}
): Promise<TableDefinition> => {
  const { jsonSchema, schemaHash } = await serializeTableSchema('item', schema);

  return {
    name: 'item',
    jsonSchema,
    schemaHash,
    options: normalizeTableOptions(config),
  };
};

/** Classifies `item` from `previous` to `next`. */
const classify = async (
  previous: ZodType,
  next: ZodType,
  previousConfig?: DatabaseTableConfig,
  nextConfig?: DatabaseTableConfig
) =>
  classifySchemaChange(
    await defineTable(previous, previousConfig),
    await defineTable(next, nextConfig)
  );

/** Kind, path and compatibility of each change. */
const summarize = (report: Awaited<ReturnType<typeof classify>>) =>
  report.changes.map(
    (change) => `${change.kind}:${change.path ?? ''}:${change.compatibility}`
  );

const base = z.object({ title: z.string().max(120), price: z.number() });

describe('classifySchemaChange', () => {
  it('creates a new table and archives a removed one', async () => {
    const definition = await defineTable(base);

    expect(classifySchemaChange(null, definition).classification).toBe(
      'created'
    );
    expect(classifySchemaChange(definition, null).classification).toBe(
      'archived'
    );
  });

  it('leaves an identical schema unchanged', async () => {
    const report = await classify(base, base);

    expect(report.classification).toBe('unchanged');
    expect(report.changes).toEqual([]);
  });

  it('accepts an optional field and a required field with default', async () => {
    const report = await classify(
      base,
      base.extend({
        subtitle: z.string().optional(),
        stock: z.number().default(0),
      })
    );

    expect(report.classification).toBe('compatible');
    expect(report.generatedSteps).toEqual([]);
  });

  it('refuses a required field without default', async () => {
    const report = await classify(base, base.extend({ stock: z.number() }));

    expect(report.classification).toBe('incompatible');
    expect(summarize(report)).toEqual(['fieldAdded:stock:incompatible']);
  });

  it('classifies widened and narrowed constraints', async () => {
    const widened = await classify(
      base,
      z.object({ title: z.string().max(200), price: z.number() })
    );
    const narrowed = await classify(
      base,
      z.object({ title: z.string().max(80), price: z.number().int() })
    );

    expect(summarize(widened)).toEqual(['constraintWidened:title:compatible']);
    // Fields are compared in the canonical (sorted) order of the JSON Schema.
    expect(summarize(narrowed)).toEqual([
      'constraintNarrowed:price:incompatible',
      'constraintNarrowed:title:incompatible',
    ]);
  });

  it('classifies enum values added and removed', async () => {
    const status = z.object({ status: z.enum(['draft', 'published']) });

    expect(
      (
        await classify(
          status,
          z.object({ status: z.enum(['draft', 'published', 'archived']) })
        )
      ).classification
    ).toBe('compatible');
    expect(
      (await classify(status, z.object({ status: z.enum(['draft']) })))
        .classification
    ).toBe('incompatible');
  });

  it('migrates a field made translatable by itself', async () => {
    const report = await classify(
      base,
      z.object({ title: translatable(z.string().max(120)), price: z.number() })
    );

    expect(report.classification).toBe('compatible');
    expect(report.generatedSteps).toEqual([
      { type: 'toTranslatable', field: 'title' },
    ]);
  });

  it('flags data loss when a field goes back to monolingual', async () => {
    const report = await classify(
      z.object({ title: translatable(z.string().max(120)) }),
      z.object({ title: z.string().max(120) })
    );

    expect(report.classification).toBe('incompatible');
    expect(report.changes[0]).toMatchObject({
      kind: 'madeMonolingual',
      dataLoss: true,
    });
  });

  it('refuses a type change and a removed field', async () => {
    const report = await classify(
      base,
      z.object({
        title: z.object({ text: z.string(), emphasis: z.boolean() }),
      })
    );

    expect(summarize(report)).toEqual([
      'typeChanged:title:incompatible',
      'fieldRemoved:price:incompatible',
    ]);
  });

  it('checks the data of a string turned into a reference', async () => {
    const report = await classify(
      z.object({ authorId: z.string() }),
      z.object({ authorId: id('author') })
    );

    expect(summarize(report)).toEqual([
      'constraintNarrowed:authorId:incompatible',
      'madeReference:authorId:incompatible',
    ]);
  });

  it('accepts an onDelete change', async () => {
    const report = await classify(
      z.object({ authorId: id('author') }),
      z.object({ authorId: id('author', { onDelete: 'cascade' }) })
    );

    expect(summarize(report)).toEqual(['onDeleteChanged:authorId:compatible']);
  });

  it('checks duplicates before a unique index', async () => {
    const report = await classify(
      base,
      base,
      { indexes: [['title']] },
      { indexes: [{ fields: ['title'], unique: true }] }
    );

    expect(report.classification).toBe('incompatible');
    expect(report.changes.map((change) => change.kind)).toEqual([
      'uniqueIndexAdded',
      'optionsChanged',
    ]);
  });

  it('applies relation and option changes without touching data', async () => {
    const report = await classify(base, base, {}, { autoFill: true });

    expect(report.classification).toBe('compatible');
    expect(summarize(report)).toEqual(['optionsChanged::compatible']);
  });
});
