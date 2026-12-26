import { describe, expect, it } from 'bun:test';
import {
  getGrantablePermissions,
  groupPermissions,
} from './accessKeyPermissions';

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

describe('getGrantablePermissions', () => {
  it('removes the dictionary write rights of a key limited to some locales', () => {
    const permissions = [
      'dictionary:read',
      'dictionary:write',
      'dictionary:admin',
      'tag:write',
    ];

    expect(getGrantablePermissions(permissions, false)).toEqual(permissions);
    expect(getGrantablePermissions(permissions, true)).toEqual([
      'dictionary:read',
      'tag:write',
    ]);
  });
});
