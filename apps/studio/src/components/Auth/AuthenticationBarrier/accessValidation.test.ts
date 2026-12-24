import { describe, expect, it } from 'bun:test';
import type { SessionAPI } from '@intlayer/backend-contract/session';
import {
  type AccessRule,
  type AccessRuleFailure,
  getAccessFailure,
  getAccessRedirectionUrl,
  getRouteAccessRules,
} from './accessValidation';

const createSession = (session: object): SessionAPI =>
  ({ user: { role: 'user' }, roles: [], ...session }) as unknown as SessionAPI;

const signedInSession = createSession({});
const organizationSession = createSession({ organization: { id: 'org' } });
const projectSession = createSession({
  organization: { id: 'org' },
  project: { id: 'project' },
});
const adminSession = createSession({
  user: { role: 'admin' },
  roles: ['admin'],
});

describe('getAccessFailure', () => {
  const cases: [AccessRule[], SessionAPI | null, AccessRuleFailure | null][] = [
    [[], null, null],
    [['authenticated'], null, 'unauthenticated'],
    [['authenticated'], signedInSession, null],
    [['project-required'], null, 'unauthenticated'],
    [['organization-required'], signedInSession, 'organization-missing'],
    [['organization-required'], organizationSession, null],
    [['project-required'], signedInSession, 'organization-missing'],
    [['project-required'], organizationSession, 'project-missing'],
    [['project-required'], projectSession, null],
    [['admin'], projectSession, 'not-admin'],
    [['admin'], adminSession, null],
  ];

  for (const [accessRules, session, expectedFailure] of cases) {
    it(`returns ${expectedFailure} for [${accessRules}] (user: ${Boolean(session)}, organization: ${Boolean(session?.organization)}, project: ${Boolean(session?.project)})`, () => {
      expect(getAccessFailure(accessRules, session)).toBe(expectedFailure);
    });
  }
});

describe('getAccessRedirectionUrl', () => {
  it('brings signed-out users back to the un-localized page', () => {
    expect(
      getAccessRedirectionUrl('unauthenticated', '/fr/dictionary', 'fr')
    ).toBe('/fr/auth/login?redirect_url=%2Fdictionary');
  });

  it('sends signed-in users where they can fix the failure', () => {
    expect(
      getAccessRedirectionUrl('organization-missing', '/projects', 'en')
    ).toBe('/organization');
    expect(getAccessRedirectionUrl('project-missing', '/fr/flags', 'fr')).toBe(
      '/fr/projects'
    );
    expect(getAccessRedirectionUrl('not-admin', '/admin/users')).toBe('/');
  });
});

describe('getRouteAccessRules', () => {
  it('collects the rules of the whole route branch', () => {
    expect(
      getRouteAccessRules([
        { staticData: {} },
        { staticData: { accessRule: 'project-required' } },
        {},
      ])
    ).toEqual(['project-required']);
  });
});
