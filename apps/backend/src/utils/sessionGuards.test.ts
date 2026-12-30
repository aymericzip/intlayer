import { describe, expect, it } from 'bun:test';
import type { Session } from '@/types/session.types';
import {
  assertAdminSignedIn,
  assertPermission,
  assertProjectInOrganization,
  requireSession,
} from './sessionGuards';

const createSession = (session: object = {}): Session =>
  ({
    user: { id: 'user' },
    organization: { id: 'organization' },
    project: {
      id: 'project',
      organizationId: 'organization',
      adminsIds: ['user'],
    },
    roles: ['project_admin'],
    ...session,
  }) as unknown as Session;

/** Runs a guard and returns the code and status it refuses with. */
const getRefusal = (guard: () => unknown) => {
  try {
    guard();
    return null;
  } catch (error) {
    const { errorKey, httpStatusCode } = error as Record<string, unknown>;
    return { errorKey, httpStatusCode };
  }
};

describe('requireSession', () => {
  it('returns the session when the values are present', () => {
    const session = createSession();

    expect(requireSession({ session }, 'user', 'project')).toBe(session);
  });

  it('refuses the first missing value, in the given order', () => {
    const session = createSession({ user: null, project: null });

    expect(
      getRefusal(() => requireSession({ session }, 'project', 'user'))
    ).toEqual({ errorKey: 'PROJECT_NOT_DEFINED', httpStatusCode: 400 });
    expect(
      getRefusal(() => requireSession({ session }, 'user', 'project'))?.errorKey
    ).toBe('USER_NOT_DEFINED');
    expect(
      getRefusal(() => requireSession({ session: null }, 'organization'))
        ?.errorKey
    ).toBe('ORGANIZATION_NOT_DEFINED');
  });
});

describe('assertProjectInOrganization', () => {
  it('refuses the project of another organization only', () => {
    const session = requireSession(
      { session: createSession() },
      'project',
      'organization'
    );

    expect(getRefusal(() => assertProjectInOrganization(session))).toBeNull();
    expect(
      getRefusal(() =>
        assertProjectInOrganization({
          ...session,
          project: { ...session.project, organizationId: 'other' as never },
        })
      )?.errorKey
    ).toBe('PROJECT_NOT_IN_ORGANIZATION');
  });
});

describe('assertPermission', () => {
  it('checks the targets against the session', () => {
    const session = createSession();

    expect(
      getRefusal(() =>
        assertPermission(session, 'project:write', {
          targetProjectIds: ['project'],
        })
      )
    ).toBeNull();
    expect(
      getRefusal(() =>
        assertPermission(session, 'project:write', {
          targetProjectIds: ['other'],
        })
      )
    ).toEqual({ errorKey: 'PERMISSION_DENIED', httpStatusCode: 403 });
  });

  it('refuses a permission the session was not granted', () => {
    expect(
      getRefusal(() =>
        assertPermission(
          createSession({ permissions: ['dictionary:read'] }),
          'dictionary:write'
        )
      )?.errorKey
    ).toBe('PERMISSION_DENIED');
  });

  it('refuses a missing session and a session without roles', () => {
    expect(
      getRefusal(() => assertPermission(null, 'dictionary:write'))?.errorKey
    ).toBe('PERMISSION_DENIED');
    expect(
      getRefusal(() =>
        assertPermission(
          createSession({ roles: undefined }),
          'dictionary:write'
        )
      )?.errorKey
    ).toBe('PERMISSION_DENIED');
  });

  it('requires the targets the role policies read', () => {
    // @ts-expect-error -- `project:write` reads `targetProjectIds`
    const checkWithoutTargets = () => assertPermission(null, 'project:write');

    expect(getRefusal(checkWithoutTargets)?.errorKey).toBe('PERMISSION_DENIED');
  });
});

describe('assertAdminSignedIn', () => {
  it('accepts the session of an admin only, never an access key', () => {
    const getCode = (session: object) =>
      getRefusal(() => assertAdminSignedIn(createSession(session)))?.errorKey;

    expect(getCode({ roles: ['admin'], authType: 'session' })).toBeUndefined();
    expect(getCode({ roles: ['org_admin'], authType: 'session' })).toBe(
      'PERMISSION_DENIED'
    );
    expect(getCode({ roles: ['admin'], accessKeyId: 'client' })).toBe(
      'PERMISSION_DENIED'
    );
    expect(getCode({ roles: ['admin'], authType: 'oauth2' })).toBe(
      'PERMISSION_DENIED'
    );
    // `intlayer login`, used by the CLI and the MCP server
    expect(
      getCode({
        roles: ['admin'],
        authType: 'oauth2',
        session: { isCliSession: true },
      })
    ).toBeUndefined();
  });
});
