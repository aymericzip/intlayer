import { describe, expect, it } from 'bun:test';
import { getFlagDeletionLock } from './flagDeletion';

const experimentRule = {
  id: 'rule',
  kind: 'experiment' as const,
  experimentKey: 'layout-test',
};

describe('getFlagDeletionLock', () => {
  it('locks a flag of the configuration', () => {
    expect(getFlagDeletionLock({ kind: 'code', isDeclared: true })).toBe(
      'declared'
    );
  });

  it('allows a content flag, and a flag gone from the configuration', () => {
    expect(getFlagDeletionLock({ kind: 'content', isDeclared: true })).toBe(
      null
    );
    expect(getFlagDeletionLock({ kind: 'code', isDeclared: false })).toBe(null);
  });

  it('locks any flag under a running experiment', () => {
    expect(
      getFlagDeletionLock({
        kind: 'content',
        isDeclared: true,
        rules: [experimentRule],
      })
    ).toBe('experiment');
  });
});
