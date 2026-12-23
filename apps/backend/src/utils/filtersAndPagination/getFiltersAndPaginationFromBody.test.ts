import { describe, expect, it } from 'bun:test';
import type { FastifyRequest } from 'fastify';
import { createSearchPattern } from './createSearchPattern';
import { getFiltersAndPaginationFromBody } from './getFiltersAndPaginationFromBody';

const parse = (query: Record<string, string | number>) =>
  getFiltersAndPaginationFromBody({ query } as unknown as FastifyRequest<{
    Querystring: Record<string, string>;
  }>);

describe('getFiltersAndPaginationFromBody', () => {
  it('reads the page, as text or number', () => {
    expect(parse({ page: '3', pageSize: 20, name: 'home' })).toMatchObject({
      page: 3,
      pageSize: 20,
      skip: 40,
      filters: { name: 'home' },
    });
  });

  it.each(['abc', '0', '-5', ''])('ignores the invalid page %p', (value) => {
    expect(parse({ page: value, pageSize: value })).toMatchObject({
      page: 1,
      pageSize: 1000,
      skip: 0,
    });
  });
});

describe('createSearchPattern', () => {
  it('takes the text literally', () => {
    expect(createSearchPattern('a(b').test('xA(By')).toBe(true);
    expect(createSearchPattern('.*').test('home')).toBe(false);
  });
});
