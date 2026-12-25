import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import {
  isSiteFeaturesTokenValid,
  signSiteFeaturesToken,
} from './siteFeaturesToken';

const subject = { userId: 'user', projectId: 'project' };
const savedSecret = process.env.BETTER_AUTH_SECRET;

beforeEach(() => {
  process.env.BETTER_AUTH_SECRET = 'test-secret';
});

afterEach(() => {
  vi.useRealTimers();
  if (savedSecret === undefined) delete process.env.BETTER_AUTH_SECRET;
  else process.env.BETTER_AUTH_SECRET = savedSecret;
});

describe('siteFeaturesToken', () => {
  it('holds for the user and the project it was issued for', () => {
    const token = signSiteFeaturesToken(subject);

    expect(isSiteFeaturesTokenValid(token, subject)).toBe(true);
    expect(
      isSiteFeaturesTokenValid(token, { ...subject, userId: 'other' })
    ).toBe(false);
    expect(
      isSiteFeaturesTokenValid(token, { ...subject, projectId: 'other' })
    ).toBe(false);
  });

  it('refuses a missing, malformed or altered token', () => {
    const [, signature] = signSiteFeaturesToken(subject).split('.');

    for (const token of [
      undefined,
      '',
      'token',
      `${Date.now() * 2}.${signature}`,
    ]) {
      expect(isSiteFeaturesTokenValid(token, subject)).toBe(false);
    }
  });

  it('expires', () => {
    vi.useFakeTimers();
    const token = signSiteFeaturesToken(subject);
    vi.setSystemTime(Date.now() + 61 * 60 * 1000);

    expect(isSiteFeaturesTokenValid(token, subject)).toBe(false);
  });
});
