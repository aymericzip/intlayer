import { describe, expect, it } from 'bun:test';
import { computeEffectivePermission, type Roles } from '@utils/permissions';
import type { Session } from '@/types/session.types';
import { canRevealAccessKeySecrets, mapSessionToAPI } from './session';

const projectId = '0123456789abcdef01234567';

const project = {
  id: projectId,
  name: 'Project',
  organizationId: '0123456789abcdef01234568',
  membersIds: [],
  adminsIds: [],
  creatorId: '0123456789abcdef01234569',
  oAuth2Access: [
    {
      id: 'key-id',
      name: 'CI',
      grants: ['dictionary:read'],
      clientId: 'client-id',
      clientSecret: 'client-secret',
      userId: '0123456789abcdef01234569',
    },
  ],
};

/** Builds a formatted session with the permissions its roles give. */
const createSession = (
  roles: Roles[],
  overrides: Partial<Session> = {}
): Session =>
  ({
    session: { id: 'session-id' },
    user: { id: '0123456789abcdef01234569', email: 'member@example.org' },
    organization: null,
    project,
    environment: null,
    authType: 'session',
    roles,
    permissions: computeEffectivePermission(roles),
    ...overrides,
  }) as unknown as Session;

describe('canRevealAccessKeySecrets', () => {
  it('reveals secrets to a browser session that can manage the project', () => {
    expect(canRevealAccessKeySecrets(createSession(['project_admin']))).toBe(
      true
    );
  });

  it('masks secrets for bearer sessions (access keys, CLI tokens)', () => {
    expect(
      canRevealAccessKeySecrets(
        createSession(['project_admin'], { authType: 'oauth2' })
      )
    ).toBe(false);
  });

  it('masks secrets for members without project:write', () => {
    expect(canRevealAccessKeySecrets(createSession(['project_reviewer']))).toBe(
      false
    );
  });

  it('masks secrets for the demo account', () => {
    expect(
      canRevealAccessKeySecrets(
        createSession(['project_admin'], { isDemo: true })
      )
    ).toBe(false);
  });

  it('masks secrets when permissions were narrowed below project:write', () => {
    expect(
      canRevealAccessKeySecrets(
        createSession(['project_admin'], { permissions: ['project:read'] })
      )
    ).toBe(false);
  });
});

describe('mapSessionToAPI', () => {
  it('masks the access key secrets of a reviewer session', () => {
    const { project: projectAPI } = mapSessionToAPI(
      createSession(['project_reviewer'])
    );

    expect(projectAPI?.oAuth2Access[0]?.clientSecret).not.toBe('client-secret');
  });

  it('masks the access keys created by another member, even for an admin', () => {
    const { project: projectAPI } = mapSessionToAPI(
      createSession(['project_admin'], {
        user: { id: '0123456789abcdef0123456a', email: 'admin@example.org' },
      } as unknown as Partial<Session>)
    );

    expect(projectAPI?.oAuth2Access[0]?.clientSecret).not.toContain(
      'client-secret'
    );
  });

  it('keeps the own access key secrets of a project admin session', () => {
    const { project: projectAPI } = mapSessionToAPI(
      createSession(['project_admin'])
    );

    expect(projectAPI?.oAuth2Access[0]?.clientSecret).toBe('client-secret');
  });
});
