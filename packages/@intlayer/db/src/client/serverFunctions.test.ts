import { describe, expect, it, vi } from 'bun:test';
import { z } from 'zod';
import { createFunctionFactory } from './functions';
import type { DatabaseFunctions } from './functionsProxy';
import { functions as untypedFunctions } from './serverFunctions';
import type { DBClient } from './types';

const fakeClient = { fake: true } as unknown as DBClient;
const mutation = createFunctionFactory<DBClient>('mutation', () => fakeClient);
const handler = vi.fn(async () => 'cart_1');

/** `functions`, typed as the generated `__DatabaseFunctionsRegistry` would. */
const functions = untypedFunctions as unknown as DatabaseFunctions<{
  addToCart: ReturnType<
    typeof mutation<{ quantity: z.ZodDefault<z.ZodNumber> }, string>
  >;
  CART_LIMIT: ReturnType<typeof mutation<Record<string, never>, number>>;
}>;

vi.mock('@intlayer/entry/db-functions', () => ({
  getDatabaseFunctions: () => ({
    addToCart: mutation({
      validation: { quantity: z.number().int().min(1).default(1) },
      handler,
    }),
    CART_LIMIT: 20,
  }),
}));

describe('functions (server)', () => {
  it('runs the handler of the database.functions module in the process', async () => {
    const request = new Request('https://app.example.com');

    expect(
      await functions.addToCart({}, { locale: 'fr' as never, request })
    ).toBe('cart_1');
    expect(handler).toHaveBeenCalledWith(
      { db: fakeClient, locale: 'fr', request },
      { quantity: 1 }
    );
  });

  it('raises FUNCTION_NOT_FOUND for an export that is not a function', async () => {
    await expect(functions.CART_LIMIT({})).rejects.toMatchObject({
      code: 'FUNCTION_NOT_FOUND',
    });
  });

  it('is not a thenable', async () => {
    expect((functions as { then?: unknown }).then).toBeUndefined();
    expect(await Promise.resolve(functions)).toBe(functions);
  });
});
