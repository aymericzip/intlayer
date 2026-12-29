import { describe, expect, it, vi } from 'bun:test';
import { z } from 'zod';
import { createFunctionFactory } from './functions';
import { callLocalFunction } from './serverFunctions';
import { type CallableFunctions, createDatabaseExportFactory } from './table';
import type { DBClient } from './types';

const fakeClient = { fake: true } as unknown as DBClient;
const mutation = createFunctionFactory<DBClient, 'mutation'>(
  'mutation',
  () => fakeClient
);
const handler = vi.fn(async () => 'cart_1');
const insert = vi.fn(async () => 'cartLine_1');

/** An export, typed as the generated registries would. */
type CartLineExport = {
  insert: typeof insert;
  list: () => Promise<unknown>;
  CART_LIMIT: () => Promise<unknown>;
} & CallableFunctions<{
  addToCart: ReturnType<
    typeof mutation<{ quantity: z.ZodDefault<z.ZodNumber> }, string>
  >;
}>;

const createExport = createDatabaseExportFactory(
  { cartLine: { insert } } as unknown as DBClient,
  callLocalFunction
);
const cartLine = createExport('cartLine', true) as unknown as CartLineExport;
const checkout = createExport('checkout', false) as unknown as CartLineExport;

vi.mock('@intlayer/entry/db-functions', () => ({
  getDatabaseFunctions: () => ({
    cartLine: {
      addToCart: async () =>
        mutation({
          key: 'cartLine',
          validation: { quantity: z.number().int().min(1).default(1) },
          handler,
        }),
      CART_LIMIT: async () => 20,
    },
    checkout: {
      list: async () =>
        mutation({
          key: 'checkout',
          validation: {},
          handler: async () => 'own list',
        }),
    },
  }),
}));

describe('named exports (server)', () => {
  it('runs the operations of the table', async () => {
    expect(await cartLine.insert()).toBe('cartLine_1');
  });

  it('runs the handler of a .db file in the process', async () => {
    const request = new Request('https://app.example.com');

    expect(
      await cartLine.addToCart({}, { locale: 'fr' as never, request })
    ).toBe('cart_1');
    expect(handler).toHaveBeenCalledWith(
      { db: fakeClient, locale: 'fr', request },
      { quantity: 1 }
    );
  });

  it('leaves the names of the operations to a key without table', async () => {
    expect(await checkout.list()).toBe('own list');
  });

  it('raises FUNCTION_NOT_FOUND for an export that is not a function', async () => {
    await expect(cartLine.CART_LIMIT()).rejects.toMatchObject({
      code: 'FUNCTION_NOT_FOUND',
      message: expect.stringContaining("query({ key: 'cartLine', … })"),
    });
  });

  it('is not a thenable', async () => {
    expect(await Promise.resolve(cartLine)).toBe(cartLine);
  });
});
