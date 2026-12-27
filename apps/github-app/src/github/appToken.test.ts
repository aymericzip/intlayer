import { describe, expect, it } from 'bun:test';
import { verify } from 'node:crypto';
import { appPublicKey, testConfig } from '../__tests__/fakeGitHub';
import { createAppToken } from './appToken';

describe('createAppToken', () => {
  it('signs a token GitHub accepts', () => {
    const token = createAppToken('42', testConfig.privateKey, 1_000_000_000);
    const [header = '', payload = '', signature = ''] = token.split('.');

    expect(
      verify(
        'RSA-SHA256',
        Buffer.from(`${header}.${payload}`),
        appPublicKey,
        Buffer.from(signature, 'base64url')
      )
    ).toBe(true);
    expect(JSON.parse(Buffer.from(payload, 'base64url').toString())).toEqual({
      iss: '42',
      iat: 1_000_000 - 60,
      exp: 1_000_000 + 540,
    });
  });
});
