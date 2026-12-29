import { describe, expect, it, vi } from 'bun:test';
import { z } from 'zod';
import { createDBHandler } from '../handler/createDBHandler';
import { id } from '../schema/metadata';
import { createFunctionFactory } from './functions';
import { callRemoteFunction, configureDBFunctions } from './remoteFunctions';
import { type CallableFunctions, createDatabaseExportFactory } from './table';
import type { DBClient } from './types';

const fakeClient = { fake: true } as unknown as DBClient;
const mutation = createFunctionFactory<DBClient, 'mutation'>(
  'mutation',
  () => fakeClient
);

/** The `.db` files of the application. */
const cartFunctions = {
  addToCart: mutation({
    key: 'cartLine',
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

/** An export, typed as the generated `__DatabaseFunctionsRegistry` would. */
const cartLine = createDatabaseExportFactory(fakeClient, callRemoteFunction)(
  'cartLine',
  true
) as unknown as CallableFunctions<
  typeof cartFunctions & { unknown: typeof cartFunctions.addToCart }
>;

/** `fetch` that hands each call to the handler, as the network would. */
const fetchThroughHandler = vi.fn(((input, init) =>
  createDBHandler({ functions: { cartLine: cartFunctions } })(
    new Request(input as string, init)
  )) as typeof fetch);

describe('named exports (browser)', () => {
  it('needs an endpoint without a page origin', async () => {
    configureDBFunctions({});

    await expect(
      cartLine.addToCart({ itemId: 'item_1' as never })
    ).rejects.toMatchObject({ code: 'MISSING_BACKEND' });
  });

  it('posts the call to createDBHandler with the headers of the transport', async () => {
    configureDBFunctions({
      url: 'https://app.example.com/api/intlayer-db',
      headers: async () => ({ Authorization: 'Bearer app-token' }),
      fetch: fetchThroughHandler,
    });

    expect(
      await cartLine.addToCart({ itemId: 'item_1' }, { locale: 'fr' as never })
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
          name: 'cartLine.addToCart',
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
      cartLine.addToCart({ itemId: 'item_1' as never, quantity: 0 })
    ).rejects.toMatchObject({ code: 'INVALID_ARGUMENTS' });
    await expect(
      cartLine.unknown({ itemId: 'item_1' as never })
    ).rejects.toMatchObject({
      code: 'FUNCTION_NOT_FOUND',
    });
  });

  it('reports a page answered instead of the functions', async () => {
    configureDBFunctions({
      url: 'https://app.example.com/api/intlayer-db',
      fetch: (async () =>
        new Response('<!doctype html>', { status: 404 })) as typeof fetch,
    });

    await expect(
      cartLine.addToCart({ itemId: 'item_1' as never })
    ).rejects.toMatchObject({ code: 'MISSING_BACKEND' });
  });
});
