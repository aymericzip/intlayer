import { describe, expect, it, vi } from 'bun:test';
import { z } from 'zod';
import { mutation as browserMutation } from '../index.browser';
import { id } from '../schema/metadata';
import { createFunctionFactory } from './functions';
import type { DBClient } from './types';

describe('query and mutation', () => {
  const fakeClient = { fake: true } as unknown as DBClient;
  const mutation = createFunctionFactory<DBClient>(
    'mutation',
    () => fakeClient
  );

  it('parses the arguments, applies defaults and passes the context', async () => {
    const handler = vi.fn(async () => 'cart_1');
    const addToCart = mutation({
      key: 'cartLine',
      validation: {
        ownerId: z.string(),
        itemId: id('item'),
        quantity: z.number().int().min(1).default(1),
      },
      handler,
    });

    const request = new Request('https://app.example.com');
    const result = await addToCart(
      { ownerId: 'user_42', itemId: 'item_1' as never },
      { locale: 'fr' as never, request }
    );

    expect(result).toBe('cart_1');
    expect(handler).toHaveBeenCalledWith(
      { db: fakeClient, locale: 'fr', request },
      { ownerId: 'user_42', itemId: 'item_1', quantity: 1 }
    );
    expect(addToCart.kind).toBe('mutation');
  });

  it('raises INVALID_ARGUMENTS with the issues of each argument', async () => {
    const handler = vi.fn();
    const addToCart = mutation({
      key: 'cartLine',
      validation: { quantity: z.number().int().min(1) },
      handler,
    });

    await expect(addToCart({ quantity: 0 })).rejects.toMatchObject({
      code: 'INVALID_ARGUMENTS',
      details: { issues: { quantity: expect.any(Array) } },
    });
    expect(handler).not.toHaveBeenCalled();
  });

  it('raises SERVER_ONLY when the browser build defines one', () => {
    const handler = vi.fn();

    expect(() =>
      browserMutation({
        key: 'cartLine',
        validation: { quantity: z.number() },
        handler,
      })
    ).toThrow(
      expect.objectContaining({
        code: 'SERVER_ONLY',
        details: { operation: 'mutation' },
      })
    );
    expect(handler).not.toHaveBeenCalled();
  });
});
