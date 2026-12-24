import { describe, expect, it } from 'bun:test';
import { buildAIUsageDays, nameAccessKeyUsage } from './aiUsageReport';

const COUNTS = { tokens: 3_000, billedTokens: 1_000, requestCount: 2 };

describe('buildAIUsageDays', () => {
  it('fills the days without usage and only credits billed tokens', () => {
    const days = buildAIUsageDays(
      [{ _id: '2026-12-02', ...COUNTS }],
      new Date('2026-12-01T00:00:00Z'),
      2
    );

    expect(days).toEqual([
      { date: '2026-12-01', tokens: 0, credits: 0, requestCount: 0 },
      { date: '2026-12-02', tokens: 3_000, credits: 1, requestCount: 2 },
    ]);
  });
});

describe('nameAccessKeyUsage', () => {
  const rows = [
    { _id: 'alice-key', ...COUNTS },
    { _id: 'bob-key', ...COUNTS },
    { _id: 'deleted-key', ...COUNTS },
    { _id: null, ...COUNTS },
  ];
  const accessKeys = [
    { clientId: 'alice-key', name: 'CI', userId: 'alice' },
    { clientId: 'bob-key', name: 'Laptop', userId: 'bob' },
  ];

  it('returns every key to an admin', () => {
    expect(
      nameAccessKeyUsage(rows, accessKeys).map(({ accessKeyId, name }) => [
        accessKeyId,
        name,
      ])
    ).toEqual([
      ['alice-key', 'CI'],
      ['bob-key', 'Laptop'],
      ['deleted-key', null],
      [null, null],
    ]);
  });

  it('only returns their own keys to a member', () => {
    expect(
      nameAccessKeyUsage(rows, accessKeys, 'alice').map(
        ({ accessKeyId }) => accessKeyId
      )
    ).toEqual(['alice-key']);
  });
});
