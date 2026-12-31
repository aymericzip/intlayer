import { describe, expect, it } from 'bun:test';
import { withStableOrder } from './withStableOrder';

describe('withStableOrder', () => {
  it('sorts equal values by id, after the asked sort', () => {
    expect(Object.entries(withStableOrder({ updatedAt: -1 }))).toEqual([
      ['updatedAt', -1],
      ['_id', 1],
    ]);
  });

  it('keeps the direction of a sort by id', () => {
    expect(withStableOrder({ _id: -1 })).toEqual({ _id: -1 });
  });
});
