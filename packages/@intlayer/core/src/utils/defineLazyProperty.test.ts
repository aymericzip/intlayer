import { describe, expect, it, vi } from 'bun:test';
import { defineLazyProperty } from './defineLazyProperty';

describe('defineLazyProperty', () => {
  it('computes nothing until the property is read', () => {
    const compute = vi.fn(() => ({ title: 'Hello' }));

    defineLazyProperty({}, 'metadata', compute);

    expect(compute).not.toHaveBeenCalled();
  });

  it('computes once, then keeps the value as a plain property', () => {
    const compute = vi.fn(() => ({ title: 'Hello' }));
    const target = defineLazyProperty<{ metadata?: unknown }, unknown>(
      {},
      'metadata',
      compute
    );

    const firstRead = target.metadata;

    expect(target.metadata).toBe(firstRead);
    expect(compute).toHaveBeenCalledTimes(1);
    expect(Object.getOwnPropertyDescriptor(target, 'metadata')).toEqual({
      value: firstRead,
      configurable: true,
      enumerable: true,
      writable: true,
    });
  });

  it('is enumerable, so spreads and Object.assign copy the value', () => {
    const target = defineLazyProperty({}, 'metadata', () => 'computed');

    expect({ ...target }).toEqual({ metadata: 'computed' });
  });

  it('takes an assigned value without computing', () => {
    const compute = vi.fn(() => 'computed');
    const target = defineLazyProperty<{ metadata?: string }, string>(
      {},
      'metadata',
      compute
    );

    target.metadata = 'assigned';

    expect(target.metadata).toBe('assigned');
    expect(compute).not.toHaveBeenCalled();
  });

  it('works on functions, whose own members a node may carry', () => {
    const renderer = defineLazyProperty(
      () => 'rendered',
      'metadata',
      () => 1
    );

    expect((renderer as unknown as { metadata: number }).metadata).toBe(1);
  });
});
