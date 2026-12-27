import { describe, expect, it } from 'bun:test';
import { testConfig } from './__tests__/fakeGitHub';
import { loadConfig } from './config';

const pem = testConfig.privateKey.export({ type: 'pkcs1', format: 'pem' });

const environment = {
  GITHUB_APP_ID: '42',
  GITHUB_APP_PRIVATE_KEY: String(pem),
  GITHUB_APP_WEBHOOK_SECRET: 'webhook-secret',
  GITHUB_APP_SERVICE_SECRET: 'a'.repeat(32),
};

describe('loadConfig', () => {
  it.each([
    ['PEM', String(pem)],
    ['PEM with escaped line breaks', String(pem).replaceAll('\n', '\\n')],
    ['base64', Buffer.from(String(pem)).toString('base64')],
  ])('reads a private key written as %s', (_format, privateKey) => {
    const config = loadConfig({
      ...environment,
      GITHUB_APP_PRIVATE_KEY: privateKey,
    });

    expect(config.privateKey.equals(testConfig.privateKey)).toBe(true);
    expect(config.port).toBe(3110);
  });

  it.each(Object.keys(environment))('refuses to start without %s', (name) => {
    expect(() => loadConfig({ ...environment, [name]: ' ' })).toThrow(name);
  });

  it('refuses a short service secret', () => {
    expect(() =>
      loadConfig({ ...environment, GITHUB_APP_SERVICE_SECRET: 'short' })
    ).toThrow('32 characters');
  });

  it('does not repeat an invalid private key in the error', () => {
    expect(() =>
      loadConfig({ ...environment, GITHUB_APP_PRIVATE_KEY: 'leaked' })
    ).toThrow(/^GITHUB_APP_PRIVATE_KEY is not a valid private key$/);
  });
});
