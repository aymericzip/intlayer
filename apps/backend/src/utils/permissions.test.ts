import { describe, expect, it } from 'bun:test';
import {
  ALL_PERMISSIONS,
  computeEffectivePermission,
  getSessionRoles,
  hasPermission,
  isDatabasePermission,
  LEGACY_ACCESS_KEY_PERMISSIONS,
  type Permission,
  restrictAccessKeyPermissions,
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

describe('analytics:write', () => {
  const canWriteFunnels = (projectOverrides?: Record<string, unknown>) => {
    const session = createSession(projectOverrides);

    return Boolean(
      hasPermission(
        getSessionRoles(session as never),
        'analytics:write'
      )(session as never)
    );
  };

  it('is granted to project members, not to reviewers (demo access)', () => {
    expect(canWriteFunnels()).toBe(true);
    expect(canWriteFunnels({ membersIds: [], viewersIds: [userId] })).toBe(
      false
    );
  });
});

describe('analytics:admin', () => {
  const canDeleteAnalytics = (session: ReturnType<typeof createSession>) =>
    Boolean(
      hasPermission(
        getSessionRoles(session as never),
        'analytics:admin'
      )(session as never)
    );

  it('is granted to the admins of the project and of its organization', () => {
    const organizationSession = createSession();
    organizationSession.organization.adminsIds = [userId] as never[];

    expect(canDeleteAnalytics(createSession({ adminsIds: [userId] }))).toBe(
      true
    );
    expect(canDeleteAnalytics(organizationSession)).toBe(true);
  });

  it('is refused to members, reviewers and legacy access keys', () => {
    expect(canDeleteAnalytics(createSession())).toBe(false);
    expect(
      canDeleteAnalytics(
        createSession({ membersIds: [], viewersIds: [userId] })
      )
    ).toBe(false);
    expect(LEGACY_ACCESS_KEY_PERMISSIONS).not.toContain('analytics:admin');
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

  it('keeps the accounts of the users out of legacy access keys', () => {
    expect(ALL_PERMISSIONS).toContain('user:admin');
    expect(LEGACY_ACCESS_KEY_PERMISSIONS).not.toContain('user:admin');
  });
});

describe('dictionary:write', () => {
  const member = {};
  const reviewer = {
    membersIds: [],
    viewersIds: [userId],
    configuration: { internationalization: { defaultLocale: 'en' } },
  };

  const canWrite = (
    project: Record<string, unknown>,
    context: Record<string, unknown> = {}
  ): boolean => {
    const session = { ...createSession(project), ...context };

    return Boolean(
      hasPermission(
        getSessionRoles(session as never),
        'dictionary:write'
      )(session as never)
    );
  };

  it('lets a member without locale limit write everything', () => {
    expect(canWrite(member)).toBe(true);
  });

  it('limits a member to the translations of their locales', () => {
    const allowedLocales = ['fr'];

    expect(canWrite(member, { allowedLocales })).toBe(false);
    expect(
      canWrite(member, { allowedLocales, translatedLocales: ['fr'] })
    ).toBe(true);
    expect(
      canWrite(member, { allowedLocales, translatedLocales: ['fr', 'es'] })
    ).toBe(false);
  });

  it('lets a reviewer write translations, never the source locale', () => {
    expect(canWrite(reviewer)).toBe(false);
    expect(canWrite(reviewer, { translatedLocales: ['fr'] })).toBe(true);
    expect(canWrite(reviewer, { translatedLocales: ['en'] })).toBe(false);
    expect(
      canWrite(reviewer, { translatedLocales: ['es'], allowedLocales: ['fr'] })
    ).toBe(false);
  });

  it('keeps the shared demo account read-only', () => {
    expect(
      canWrite(reviewer, { translatedLocales: ['fr'], isDemo: true })
    ).toBe(false);
  });

  it('is removed from an access key limited to some locales', () => {
    const permissions: Permission[] = [
      'dictionary:read',
      'dictionary:write',
      'dictionary:admin',
    ];

    expect(restrictAccessKeyPermissions(permissions, ['fr' as never])).toEqual([
      'dictionary:read',
    ]);
    expect(restrictAccessKeyPermissions(permissions, null)).toEqual(
      permissions
    );
  });

  it('applies the same rules to the glossary, deleted by an admin only', () => {
    const can = (
      action: 'write' | 'admin',
      project: Record<string, unknown>,
      context: Record<string, unknown> = {}
    ): boolean => {
      const session = { ...createSession(project), ...context };

      return Boolean(
        hasPermission(
          getSessionRoles(session as never),
          `glossary:${action}`
        )(session as never)
      );
    };
    const limitedToFrench = { allowedLocales: ['fr'] };

    expect(can('write', member)).toBe(true);
    expect(can('admin', member)).toBe(false);
    expect(can('write', reviewer)).toBe(false);
    expect(
      can('write', reviewer, { ...limitedToFrench, translatedLocales: ['fr'] })
    ).toBe(true);
    expect(
      can('write', reviewer, { ...limitedToFrench, translatedLocales: ['es'] })
    ).toBe(false);
    expect(can('write', reviewer, { translatedLocales: ['en'] })).toBe(false);
    expect(
      can('write', reviewer, { translatedLocales: ['fr'], isDemo: true })
    ).toBe(false);
    expect(can('admin', reviewer)).toBe(false);
    expect(
      restrictAccessKeyPermissions(
        ['glossary:read', 'glossary:write', 'glossary:admin'],
        ['fr' as never]
      )
    ).toEqual(['glossary:read']);
  });

  it('lets an organization admin manage the dictionaries of a project', () => {
    const session = createSession({ membersIds: [] });
    const roles = getSessionRoles({
      ...session,
      organization: { ...session.organization, adminsIds: [userId] },
    } as never);

    expect(hasPermission(roles, 'dictionary:admin')(session as never)).toBe(
      true
    );
  });
});

describe('scope of a CLI session token', () => {
  const organization = { id: 'organization', membersIds: ['user'] };
  const project = { id: 'project', organizationId: 'organization' };
  const getChecks = (cliSessionScope: 'user' | 'organization' | 'project') => {
    const session = {
      session: { cliSessionScope },
      user: { id: 'user' },
      organization,
      project,
    };
    const canReadProject = (targetProject: object): unknown =>
      hasPermission(
        ['org_admin'],
        'project:read'
      )({ ...session, targetProjects: [targetProject] } as never);

    return {
      selected: canReadProject(project),
      sibling: canReadProject({ ...project, id: 'sibling' }),
      foreign: canReadProject({ id: 'foreign', organizationId: 'other' }),
    };
  };

  it('limits the targets of a check', () => {
    expect(getChecks('project')).toEqual({
      selected: true,
      sibling: false,
      foreign: false,
    });
    expect(getChecks('organization')).toEqual({
      selected: true,
      sibling: true,
      foreign: false,
    });
  });
});
