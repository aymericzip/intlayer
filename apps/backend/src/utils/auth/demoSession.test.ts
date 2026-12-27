import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { DEMO_SESSION_DURATION_MS, isDemoSessionUsable } from './demoSession';

const CREATED_AT = new Date('2026-12-27T10:00:00Z');
const STUDIO_ORIGIN = 'https://studio.intlayer.org';

describe('isDemoSessionUsable', () => {
  beforeEach(() => {
    vi.stubEnv('STUDIO_URL', `${STUDIO_ORIGIN}/`);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('accepts Studio, its server included, and no other site', () => {
    const isUsableFrom = (origin: string | null) =>
      isDemoSessionUsable({ createdAt: CREATED_AT, origin, now: CREATED_AT });

    expect(isUsableFrom(STUDIO_ORIGIN)).toBe(true);
    expect(isUsableFrom(null)).toBe(true);
    expect(isUsableFrom('https://intlayer.org')).toBe(false);
    expect(isUsableFrom('null')).toBe(false);
  });

  it('expires a fixed time after the sign-in', () => {
    const isUsableAfter = (age: number) =>
      isDemoSessionUsable({
        // Serialized dates are read too
        createdAt: CREATED_AT.toISOString(),
        origin: STUDIO_ORIGIN,
        now: new Date(CREATED_AT.getTime() + age),
      });

    expect(isUsableAfter(DEMO_SESSION_DURATION_MS - 1)).toBe(true);
    expect(isUsableAfter(DEMO_SESSION_DURATION_MS)).toBe(false);
  });
});
