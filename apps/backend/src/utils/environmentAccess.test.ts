import { describe, expect, it } from 'bun:test';
import type { Session } from '@/types/session.types';
import {
  assertEnvironmentAllowed,
  getDictionaryEnvironmentFilter,
  getEnvironmentLimitsFilter,
  getNewDictionaryEnvironmentId,
  isEnvironmentAllowed,
  requireDictionaryEnvironmentFilter,
} from './environmentAccess';

const createSession = (
  activeEnvironmentId: string | undefined,
  limits: Partial<Session> = {}
) =>
  ({
    session: { activeEnvironmentId },
    roles: ['project_user'],
    ...limits,
  }) as unknown as Session;

describe('environment access of a member', () => {
  it('reads and writes the environment of the session', () => {
    const session = createSession('staging', {
      allowedEnvironmentIds: ['staging'],
    });

    expect(getDictionaryEnvironmentFilter(session)).toEqual({
      environmentId: 'staging',
    });
    expect(getNewDictionaryEnvironmentId(session)).toBe('staging');
    expect(getNewDictionaryEnvironmentId(createSession(undefined))).toBeNull();
  });

  it('refuses an environment outside its limits', () => {
    const session = createSession(undefined, {
      allowedEnvironmentIds: ['staging'],
    });

    expect(isEnvironmentAllowed(session, null)).toBe(false);
    expect(getDictionaryEnvironmentFilter(session)).toBeNull();
    expect(() => requireDictionaryEnvironmentFilter(session)).toThrow();
    expect(() => getNewDictionaryEnvironmentId(session)).toThrow();
    expect(() => assertEnvironmentAllowed(session, 'other')).toThrow();
    expect(getEnvironmentLimitsFilter(session)).toEqual({
      environmentId: { $in: ['staging'] },
    });
  });

  it('does not limit an administrator', () => {
    const session = createSession(undefined, {
      roles: ['project_admin'],
      allowedEnvironmentIds: [],
    });

    expect(isEnvironmentAllowed(session, 'staging')).toBe(true);
    expect(getEnvironmentLimitsFilter(session)).toEqual({});
  });
});

describe('environment access of an access key', () => {
  it('keeps the limits of a key created by an administrator', () => {
    const session = createSession(undefined, {
      roles: ['project_admin'],
      accessKeyId: 'key',
      allowedEnvironmentIds: ['staging'],
    });

    expect(isEnvironmentAllowed(session, null)).toBe(false);
    expect(getDictionaryEnvironmentFilter(session)).toEqual({
      environmentId: { $in: ['staging'] },
    });
    expect(getNewDictionaryEnvironmentId(session)).toBe('staging');
  });

  it('does not guess between several environments', () => {
    const session = createSession(undefined, {
      accessKeyId: 'key',
      allowedEnvironmentIds: ['staging', 'preview'],
    });

    expect(() => getNewDictionaryEnvironmentId(session)).toThrow();
  });
});
