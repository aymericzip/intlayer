import { describe, expect, it, vi } from 'bun:test';

vi.mock('./useAnalytics', () => ({ useAnalytics: () => undefined }));

import { AnalyticsProvider } from './AnalyticsProvider';

describe('AnalyticsProvider', () => {
  it('returns null rather than undefined without children (React < 18)', () => {
    expect(AnalyticsProvider({})).toBeNull();
  });

  it('returns its children', () => {
    expect(AnalyticsProvider({ children: 'content' })).toBe('content');
  });
});
