import { expect, it } from 'bun:test';
import { getNextSort } from './getNextSort';

it('sorts a new column in ascending order', () => {
  expect(getNextSort({ sortBy: 'name', sortOrder: 'asc' }, 'date')).toEqual({
    sortBy: 'date',
    sortOrder: 'asc',
  });
  expect(getNextSort({}, 'name')).toEqual({ sortBy: 'name', sortOrder: 'asc' });
});

it('reverses the column already sorted', () => {
  expect(getNextSort({ sortBy: 'name', sortOrder: 'asc' }, 'name')).toEqual({
    sortBy: 'name',
    sortOrder: 'desc',
  });
  expect(getNextSort({ sortBy: 'name', sortOrder: 'desc' }, 'name')).toEqual({
    sortBy: 'name',
    sortOrder: 'asc',
  });
});
