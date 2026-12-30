import { describe, expect, it } from 'bun:test';
import {
  getDeclaredFeatures,
  getFeaturePermissions,
  getGrantablePermissions,
  groupPermissions,
  parseProjectFeatures,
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
  it('removes the dictionary and glossary write rights of a key limited to some locales', () => {
    const permissions = [
      'dictionary:read',
      'dictionary:write',
      'dictionary:admin',
      'glossary:write',
      'tag:write',
    ];

    expect(getGrantablePermissions(permissions, false)).toEqual(permissions);
    expect(getGrantablePermissions(permissions, true)).toEqual([
      'dictionary:read',
      'tag:write',
    ]);
  });
});

describe('project features', () => {
  it('leaves out the unknown features', () => {
    expect(parseProjectFeatures('database,unknown,toString,flags')).toEqual([
      'database',
      'flags',
    ]);
    expect(parseProjectFeatures(undefined)).toEqual([]);
  });

  it('reads the features active in the pushed configuration', () => {
    expect(
      getDeclaredFeatures({
        database: true,
        variants: true,
        flags: false,
        experiments: true,
        pushId: 'push-1',
      })
    ).toEqual(['database', 'experiments']);
    expect(getDeclaredFeatures(undefined)).toEqual([]);
  });

  it('never suggests an admin right', () => {
    const permissions = getFeaturePermissions([
      'database',
      'flags',
      'experiments',
      'analytics',
    ]);

    expect(permissions).toContain('databaseSchema:write');
    expect(permissions).toContain('analytics:read');
    expect(
      permissions.filter((permission) => permission.endsWith(':admin'))
    ).toEqual([]);
  });
});
