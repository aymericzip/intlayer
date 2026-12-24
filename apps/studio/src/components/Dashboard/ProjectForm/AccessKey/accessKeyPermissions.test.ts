import { expect, it } from 'bun:test';
import { groupPermissions } from './accessKeyPermissions';

it('groups permissions by category and resource, in the sidebar order', () => {
  expect(
    groupPermissions([
      'project:read',
      'databaseSchema:read',
      'dictionary:write',
      'databaseSchema:write',
      'dictionary:read',
    ])
  ).toEqual([
    {
      id: 'content',
      sidebarSection: undefined,
      resources: [
        {
          resource: 'dictionary',
          permissions: { read: 'dictionary:read', write: 'dictionary:write' },
        },
      ],
    },
    {
      id: 'database',
      sidebarSection: 'database',
      resources: [
        {
          resource: 'databaseSchema',
          permissions: {
            read: 'databaseSchema:read',
            write: 'databaseSchema:write',
          },
        },
      ],
    },
    {
      id: 'settings',
      sidebarSection: undefined,
      resources: [
        { resource: 'project', permissions: { read: 'project:read' } },
      ],
    },
  ]);
});

it('keeps the permissions of an unknown resource', () => {
  const [settings] = groupPermissions(['webhook:read']);

  expect(settings.id).toBe('settings');
  expect(settings.resources[0].resource).toBe('webhook');
});
