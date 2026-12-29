import { describe, expect, it, vi } from 'bun:test';
import { z } from 'zod';
import { createFunctionFactory } from '../client/functions';
import type { DBClient } from '../client/types';
import { DatabaseError } from '../core/DatabaseError';
import { createDBHandler } from './createDBHandler';

const fakeClient = { fake: true } as unknown as DBClient;
const mutation = createFunctionFactory<DBClient>('mutation', () => fakeClient);

const addToCart = mutation({
  key: 'cartLine',
  validation: { quantity: z.number().int().min(1).default(1) },
  handler: async ({ request, locale }, { quantity }) => ({
    quantity,
    locale,
    session: request?.headers.get('authorization'),
  }),
});

const failing = mutation({
  key: 'cartLine',
  validation: {},
  handler: async () => {
    throw new DatabaseError('UNAUTHORIZED', {}, 'Sign in first.');
  },
});

// A functions module, as `import * as cartFunctions` sees it
const handler = createDBHandler({
  functions: { cartLine: { addToCart, failing, CART_LIMIT: 20 } },
});

/** Posts a call to the handler. */
const call = (body: unknown, headers: Record<string, string> = {}) =>
  handler(
    new Request('https://app.example.com/api/intlayer-db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
    })
  );

describe('createDBHandler', () => {
  it('runs a function with the request and the locale', async () => {
    const response = await call(
      { name: 'cartLine.addToCart', arguments: {}, locale: 'fr' },
      { Authorization: 'Bearer app-token' }
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      data: { quantity: 1, locale: 'fr', session: 'Bearer app-token' },
    });
  });

  it('refuses a body that is not JSON', async () => {
    const response = await handler(
      new Request('https://app.example.com/api/intlayer-db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'name=addToCart',
      })
    );

    expect(response.status).toBe(415);
  });

  it('serves the functions given only, by name', async () => {
    for (const name of [
      'cartLine.CART_LIMIT',
      'cartLine.toString',
      'cartLine.unknown',
      'cartLine',
      'unknown.addToCart',
      'constructor.name',
    ]) {
      expect((await call({ name })).status).toBe(404);
    }
  });

  it('answers the error of a function with its code', async () => {
    const invalid = await call({
      name: 'cartLine.addToCart',
      arguments: { quantity: 0 },
    });
    const unauthorized = await call({ name: 'cartLine.failing' });

    expect(invalid.status).toBe(400);
    expect(unauthorized.status).toBe(401);
    expect((await unauthorized.json()).error).toMatchObject({
      code: 'UNAUTHORIZED',
      message: 'Sign in first.',
    });
  });

  it('serves the .db files by default', async () => {
    vi.doMock('@intlayer/entry/db-functions', () => ({
      getDatabaseFunctions: () => ({
        cartLine: { addToCart: async () => addToCart },
      }),
    }));
    const { createDBHandler: createDefaultHandler } =
      await import('./createDBHandler');
    const response = await createDefaultHandler()(
      new Request('https://app.example.com/api/intlayer-db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'cartLine.addToCart',
          arguments: { quantity: 2 },
        }),
      })
    );

    expect(await response.json()).toMatchObject({
      success: true,
      data: { quantity: 2 },
    });
    vi.doUnmock('@intlayer/entry/db-functions');
  });

  it('hides the message of an unexpected error', async () => {
    const crashing = mutation({
      key: 'cartLine',
      validation: {},
      handler: async () => {
        throw new Error('database password is hunter2');
      },
    });
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const response = await createDBHandler({
      functions: { cartLine: { crash: crashing } },
    })(
      new Request('https://app.example.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'cartLine.crash' }),
      })
    );

    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain('hunter2');
    consoleError.mockRestore();
  });
});
