import { describe, expect, it } from 'bun:test';
import { isSidebarItemOpen } from './DashboardSidebar';

const createItem = (key: string, href: string) => ({
  key,
  href,
  label: key,
  title: key,
});

describe('isSidebarItemOpen', () => {
  const table = createItem('database-post', '/database/post');
  const record = createItem('record-post/1', '/database/post/1');

  it('opens a table from its sections and its records', () => {
    expect(isSidebarItemOpen(table, '/database/post/schema')).toBe(true);
    expect(isSidebarItemOpen(table, '/database/post/1')).toBe(true);
    expect(isSidebarItemOpen(table, '/database/author')).toBe(false);
  });

  it('opens a record from its own page only', () => {
    expect(isSidebarItemOpen(record, '/database/post/1')).toBe(true);
    expect(isSidebarItemOpen(record, '/database/post')).toBe(false);
    expect(isSidebarItemOpen(record, '/database/post/2')).toBe(false);
  });
});
