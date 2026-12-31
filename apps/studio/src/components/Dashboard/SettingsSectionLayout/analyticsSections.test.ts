import { describe, expect, it } from 'bun:test';
import { getAnalyticsSections } from './analyticsSections';

const getSectionIds = (permissions?: string[]) =>
  getAnalyticsSections(permissions).map((section) => section.id);

describe('getAnalyticsSections', () => {
  it('hides the danger zone without the permission to delete the data', () => {
    expect(getSectionIds()).toEqual(['audience', 'signals', 'funnels']);
    expect(getSectionIds(['analytics:write'])).not.toContain('danger-zone');
  });

  it('ends with the danger zone for the admins', () => {
    expect(getSectionIds(['analytics:admin']).at(-1)).toBe('danger-zone');
  });
});
