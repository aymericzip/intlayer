import { describe, expect, it } from 'bun:test';
import { orderTablesByReferences } from './databaseEnvironmentCopy.service';
import {
  authorTable,
  commentTable,
  postTable,
  tagTable,
  testLocales,
} from './databaseTestFixtures';

describe('orderTablesByReferences', () => {
  it('copies referenced tables before the tables referencing them', () => {
    const order = orderTablesByReferences(
      [commentTable, postTable, tagTable, authorTable],
      testLocales
    ).map((table) => table.name);

    expect(order.indexOf('author')).toBeLessThan(order.indexOf('post'));
    expect(order.indexOf('tag')).toBeLessThan(order.indexOf('post'));
    expect(order.indexOf('post')).toBeLessThan(order.indexOf('comment'));
    expect(order).toHaveLength(4);
  });
});
