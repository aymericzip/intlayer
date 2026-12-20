import { describe, expect, it, vi } from 'bun:test';
import { z } from 'zod';
import { createDBHandler } from '../handler/createDBHandler';
import { id } from '../schema/metadata';
import { createFunctionFactory } from './functions';
import type { DatabaseFunctions } from './functionsProxy';
import {
  configureDBFunctions,
  functions as untypedFunctions,
} from './remoteFunctions';
import type { DBClient } from './types';

const fakeClient = { fake: true } as unknown as DBClient;
const mutation = createFunctionFactory<DBClient>('mutation', () => fakeClient);

/** The `database.functions` module of the application. */
const cartFunctions = {
  addToCart: mutation({
    validation: {
      itemId: id('item'),
      quantity: z.number().int().min(1).default(1),
    },
    handler: async ({ locale, request }, { itemId, quantity }) => ({
      itemId,
      quantity,
      locale,
      session: request?.headers.get('authorization'),
    }),
  }),
};

/** `functions`, typed as the generated `__DatabaseFunctionsRegistry` would. */
const functions = untypedFunctions as unknown as DatabaseFunctions<
  typeof cartFunctions & { unknown: typeof cartFunctions.addToCart }
>;

/** `fetch` that hands each call to the handler, as the network would. */
const fetchThroughHandler = vi.fn(((input, init) =>
  createDBHandler({ functions: cartFunctions })(
    new Request(input as string, init)
  )) as typeof fetch);

describe('functions (browser)', () => {
  it('needs an endpoint without a page origin', async () => {
    configureDBFunctions({});

    await expect(
      functions.addToCart({ itemId: 'item_1' as never })
    ).rejects.toMatchObject({ code: 'MISSING_BACKEND' });
  });

  it('posts the call to createDBHandler with the headers of the transport', async () => {
    configureDBFunctions({
      url: 'https://app.example.com/api/intlayer-db',
      headers: async () => ({ Authorization: 'Bearer app-token' }),
      fetch: fetchThroughHandler,
    });

    expect(
      await functions.addToCart({ itemId: 'item_1' }, { locale: 'fr' as never })
    ).toEqual({
      itemId: 'item_1',
      quantity: 1,
      locale: 'fr',
      session: 'Bearer app-token',
    });
    expect(fetchThroughHandler).toHaveBeenCalledWith(
      'https://app.example.com/api/intlayer-db',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          name: 'addToCart',
          arguments: { itemId: 'item_1' as never },
          locale: 'fr',
        }),
      })
    );
  });

  it('maps the error answered by the endpoint', async () => {
    configureDBFunctions({
      url: 'https://app.example.com/api/intlayer-db',
      fetch: fetchThroughHandler,
    });

    await expect(
      functions.addToCart({ itemId: 'item_1' as never, quantity: 0 })
    ).rejects.toMatchObject({ code: 'INVALID_ARGUMENTS' });
    await expect(
      functions.unknown({ itemId: 'item_1' as never })
    ).rejects.toMatchObject({
      code: 'FUNCTION_NOT_FOUND',
    });
  });
});
