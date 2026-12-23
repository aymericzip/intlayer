import { describe, expect, it } from 'bun:test';
import {
  ALL_PERMISSIONS,
  computeEffectivePermission,
  getSessionRoles,
  hasPermission,
  isDatabasePermission,
  LEGACY_ACCESS_KEY_PERMISSIONS,
  type Permission,
} from './permissions';

const userId = 'user-1';

const createSession = (projectOverrides: Record<string, unknown> = {}) => ({
  user: { id: userId, email: 'member@example.com' },
  organization: {
    id: 'organization-1',
    membersIds: [userId],
    adminsIds: [],
  },
  project: {
    id: 'project-1',
    organizationId: 'organization-1',
    membersIds: [userId],
    adminsIds: [],
    ...projectOverrides,
  },
});

const canReadAnalytics = (
  session: ReturnType<typeof createSession>,
  permissions?: Permission[]
): boolean => {
  const roles = getSessionRoles(session as never);

  return Boolean(
    hasPermission(
      roles,
      'analytics:read'
    )({
      ...session,
      ...(permissions && { permissions }),
    })
  );
};

describe('analytics:read', () => {
  it('is granted to project members', () => {
    expect(canReadAnalytics(createSession())).toBe(true);
  });

  it('is granted to project reviewers (demo access)', () => {
    expect(
      canReadAnalytics(createSession({ membersIds: [], viewersIds: [userId] }))
    ).toBe(true);
  });

  it('is denied outside the project', () => {
    const session = createSession({ membersIds: [] });
    session.organization.membersIds = [];

    expect(canReadAnalytics(session)).toBe(false);
  });

  it('is part of a member session effective permissions', () => {
    const roles = getSessionRoles(createSession() as never);

    expect(computeEffectivePermission(roles)).toContain('analytics:read');
  });
});

describe('hasPermission with access key grants', () => {
  it('denies a permission the session was not granted', () => {
    expect(canReadAnalytics(createSession(), ['dictionary:read'])).toBe(false);
  });

  it('allows a granted permission the role also allows', () => {
    expect(canReadAnalytics(createSession(), ['analytics:read'])).toBe(true);
  });

  it('never grants beyond the role policy', () => {
    const roles = getSessionRoles(createSession() as never);

    expect(
      hasPermission(
        roles,
        'project:admin'
      )({
        ...createSession(),
        permissions: ['project:admin'],
        targetProjectIds: ['project-1'],
      })
    ).toBeFalsy();
  });
});

describe('database permissions (spec §10.2.3)', () => {
  const databasePermissions: Permission[] = [
    'databaseSchema:read',
    'databaseSchema:write',
    'databaseSchema:admin',
    'databaseRecord:read',
    'databaseRecord:write',
    'databaseRecord:admin',
  ];

  /** Permissions a session passes, among the database ones. */
  const getGrantedDatabasePermissions = (
    session: Record<string, unknown>,
    target: Record<string, unknown> = {}
  ): Permission[] => {
    const roles = getSessionRoles(session as never);

    return databasePermissions.filter((permission) =>
      Boolean(
        hasPermission(roles, permission)({ ...session, ...target } as never)
      )
    );
  };

  const production = { id: 'environment-1', isDefault: true };
  const development = { id: 'environment-2', isDefault: false };

  it('gives every database permission to a project admin', () => {
    expect(
      getGrantedDatabasePermissions({
        ...createSession({ adminsIds: [userId] }),
        environment: production,
      })
    ).toEqual(databasePermissions);
  });

  it('lets a project member push schemas outside production only', () => {
    expect(
      getGrantedDatabasePermissions({
        ...createSession(),
        environment: production,
      })
    ).toEqual([
      'databaseSchema:read',
      'databaseRecord:read',
      'databaseRecord:write',
    ]);
    expect(
      getGrantedDatabasePermissions({
        ...createSession(),
        environment: development,
      })
    ).toEqual([
      'databaseSchema:read',
      'databaseSchema:write',
      'databaseRecord:read',
      'databaseRecord:write',
    ]);
  });

  it('lets a reviewer write translations only', () => {
    const reviewerSession = createSession({
      membersIds: [],
      viewersIds: [userId],
    });

    expect(getGrantedDatabasePermissions(reviewerSession)).toEqual([
      'databaseSchema:read',
      'databaseRecord:read',
    ]);
    expect(
      getGrantedDatabasePermissions(reviewerSession, {
        targetTranslationsOnly: true,
      })
    ).toEqual([
      'databaseSchema:read',
      'databaseRecord:read',
      'databaseRecord:write',
    ]);
  });

  it('keeps the shared demo account read-only', () => {
    const demoSession = {
      ...createSession({ membersIds: [], viewersIds: [userId] }),
      isDemo: true,
    };

    expect(
      getGrantedDatabasePermissions(demoSession, {
        targetTranslationsOnly: true,
      })
    ).toEqual(['databaseSchema:read', 'databaseRecord:read']);
  });

  it('lets an organization admin free storage without reading records', () => {
    const session = {
      ...createSession({ membersIds: [] }),
      organization: {
        id: 'organization-1',
        membersIds: [],
        adminsIds: [userId],
      },
    };

    expect(getGrantedDatabasePermissions(session)).toEqual([
      'databaseSchema:read',
      'databaseSchema:admin',
    ]);
  });

  it('never shows records to the Intlayer team', () => {
    const session = {
      ...createSession({ membersIds: [] }),
      user: { id: userId, email: 'staff@example.com', role: 'admin' },
    };

    session.organization.membersIds = [];

    expect(getGrantedDatabasePermissions(session)).toEqual([
      'databaseSchema:read',
    ]);
  });

  it('lists the database permissions in a member session', () => {
    const roles = getSessionRoles(createSession() as never);

    expect(computeEffectivePermission(roles)).toEqual(
      expect.arrayContaining([
        'databaseSchema:read',
        'databaseRecord:read',
        'databaseRecord:write',
      ])
    );
  });

  it('keeps database access out of legacy access keys', () => {
    expect(LEGACY_ACCESS_KEY_PERMISSIONS.some(isDatabasePermission)).toBe(
      false
    );
    expect(ALL_PERMISSIONS.filter(isDatabasePermission)).toHaveLength(6);
  });
});
