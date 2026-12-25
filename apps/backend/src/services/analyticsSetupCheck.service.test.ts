import { describe, expect, it, vi } from 'bun:test';

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

const { getAnalyticsSetupStatus } =
  await import('./analyticsSetupCheck.service');

const APPLICATION_URLS = ['https://example.com', 'https://example.fr'];
const CLIENT_IDS = ['project_key'];
const WORKING_APPLICATION = {
  isReachable: true,
  origin: 'https://www.example.com',
  clientId: 'project_key',
};

describe('getAnalyticsSetupStatus', () => {
  it.each([
    ['working', {}],
    ['working', { origin: 'https://example.fr' }],
    ['unreachable', { isReachable: false }],
    ['notDetected', { clientId: undefined }],
    ['unknownAccessKey', { clientId: 'other_key' }],
    ['otherDomain', { origin: 'https://other.com' }],
  ] as const)('reports %s', (status, change) => {
    expect(
      getAnalyticsSetupStatus(
        { ...WORKING_APPLICATION, ...change },
        APPLICATION_URLS,
        CLIENT_IDS
      )
    ).toBe(status);
  });
});
