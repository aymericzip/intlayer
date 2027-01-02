import { describe, expect, it } from 'bun:test';
import type { AuthenticatedOAuth2Token } from '@/types/oAuth2.types';
import {
  assertAccessKeyIpAllowed,
  getAccessKeyEnforcedPermissions,
  getOAuth2AccessTokenContext,
  isAccessKeyExpired,
} from './oAuth2.service';

describe('isAccessKeyExpired', () => {
  const now = new Date('2026-11-10T12:00:00.000Z');

  it('never expires a key without expiry date', () => {
    expect(isAccessKeyExpired({ expiresAt: undefined }, now)).toBe(false);
  });

  it('expires a key at and after its expiry date', () => {
    expect(isAccessKeyExpired({ expiresAt: now }, now)).toBe(true);
    expect(
      isAccessKeyExpired({ expiresAt: new Date('2026-11-09T00:00:00Z') }, now)
    ).toBe(true);
  });

  it('keeps a key valid before its expiry date', () => {
    expect(
      isAccessKeyExpired({ expiresAt: new Date('2026-11-11T00:00:00Z') }, now)
    ).toBe(false);
  });
});

describe('assertAccessKeyIpAllowed', () => {
  it('refuses only a client outside the addresses of the key', () => {
    const accessKey = { allowedIpAddresses: ['203.0.113.0/24'] };

    expect(() =>
      assertAccessKeyIpAllowed(accessKey, '203.0.113.7')
    ).not.toThrow();
    expect(() => assertAccessKeyIpAllowed(accessKey, '198.51.100.1')).toThrow(
      'cannot be used from your IP address'
    );
    expect(() => assertAccessKeyIpAllowed({}, '198.51.100.1')).not.toThrow();
  });
});

describe('getAccessKeyEnforcedPermissions', () => {
  it('enforces the grants of a key created with enforcement', () => {
    expect(
      getAccessKeyEnforcedPermissions({
        grants: ['dictionary:read'],
        grantsEnforced: true,
      })
    ).toEqual(['dictionary:read']);
  });

  it('enforces an empty grant list (no access)', () => {
    expect(
      getAccessKeyEnforcedPermissions({ grants: [], grantsEnforced: true })
    ).toEqual([]);
  });

  it('keeps the creator permissions of a legacy key, without database access', () => {
    const permissions = getAccessKeyEnforcedPermissions({
      grants: ['dictionary:read'],
    });

    expect(permissions).toContain('dictionary:write');
    expect(permissions).toContain('project:admin');
    expect(
      permissions.filter(
        (permission) =>
          permission.startsWith('databaseSchema:') ||
          permission.startsWith('databaseRecord:')
      )
    ).toEqual([]);
  });

  it('gives database access to a key whose grants list it', () => {
    expect(
      getAccessKeyEnforcedPermissions({
        grants: ['databaseRecord:read', 'databaseRecord:write'],
        grantsEnforced: true,
      })
    ).toEqual(['databaseRecord:read', 'databaseRecord:write']);
  });
});

describe('getOAuth2AccessTokenContext', () => {
  const token = {
    accessToken: 'token',
    accessTokenExpiresAt: new Date(Date.now() + 60_000),
    user: { id: 'user' },
    project: { id: 'project' },
    organization: { id: 'organization' },
    projectDocument: { id: 'project' },
    oAuth2Access: {
      clientId: 'client',
      grants: ['dictionary:read'],
      grantsEnforced: true,
      allowedIpAddresses: ['203.0.113.0/24'],
    },
  } as unknown as AuthenticatedOAuth2Token;

  it('limits the session to the grants of the access key', () => {
    expect(getOAuth2AccessTokenContext(token, '203.0.113.7')).toMatchObject({
      accessKeyId: 'client',
      permissions: ['dictionary:read'],
      allowedEnvironmentIds: null,
    });
  });

  it('refuses an address outside the ones of the key', () => {
    expect(() => getOAuth2AccessTokenContext(token, '198.51.100.1')).toThrow(
      'cannot be used from your IP address'
    );
  });

  it('refuses an expired token', () => {
    expect(() =>
      getOAuth2AccessTokenContext(
        { ...token, accessTokenExpiresAt: new Date(0) },
        '203.0.113.7'
      )
    ).toThrow();
  });
});
