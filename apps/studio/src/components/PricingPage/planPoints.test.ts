import { describe, expect, it } from 'bun:test';
import { formatPlanLimit } from './planPoints';

describe('formatPlanLimit', () => {
  it('formats the limits in the locale', () => {
    expect(formatPlanLimit('free', 'storage', 'en')).toBe('50 MB');
    expect(formatPlanLimit('enterprise', 'storage', 'en')).toBe('10 GB');
    expect(formatPlanLimit('premium', 'aiCredits', 'en')).toBe('10,000');
  });

  it('has no text for an unlimited plan', () => {
    expect(formatPlanLimit('enterprise', 'projects', 'en')).toBeUndefined();
    expect(formatPlanLimit('lifetime', 'experiments', 'en')).toBeUndefined();
  });
});
