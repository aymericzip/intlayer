import { describe, expect, it } from 'bun:test';
import { z } from 'zod';
import { hasSchemaErrors } from '../core/schemaIssues';
import { id, translatable } from './metadata';
import { prepareDatabaseTables } from './prepareDatabaseTables';

const internationalization = { locales: ['en', 'fr', 'es'] as never[] };

describe('prepareDatabaseTables', () => {
  it('prepares the tables declared in database.tables only', async () => {
    const { tables, issues } = await prepareDatabaseTables({
      internationalization,
      schemas: {
        item: z.object({
          title: translatable(z.string().max(120)),
          price: z.number().nonnegative(),
        }),
        cartLine: z.object({
          ownerId: z.string(),
          itemId: id('item', { onDelete: 'cascade' }),
          quantity: z.number().int().min(1),
        }),
        dictionaryOnly: z.object({ label: z.string() }),
      },
      database: {
        tables: {
          item: { indexes: [['price']], autoFill: true, publicRead: true },
          cartLine: { indexes: [{ fields: ['ownerId'], unique: false }] },
        },
      },
    });

    expect(hasSchemaErrors(issues)).toBe(false);
    expect(tables.map((table) => table.name)).toEqual(['item', 'cartLine']);
    expect(tables[0]?.options).toEqual({
      autoFill: true,
      publicRead: {},
      owner: null,
      indexes: [{ fields: ['price'], unique: false }],
      variants: { enabled: false, names: null, objects: false },
    });
  });

  it('returns no table when one declaration is invalid', async () => {
    const { tables, issues } = await prepareDatabaseTables({
      internationalization,
      schemas: {
        cartLine: z.object({ itemId: id('item') }),
      },
      database: { tables: { cartLine: {}, missing: {} } },
    });

    expect(tables).toEqual([]);
    expect(issues.map((issue) => issue.code).sort()).toEqual([
      'TABLE_NOT_IN_SCHEMAS',
      'UNKNOWN_REFERENCE_TABLE',
    ]);
  });
});
