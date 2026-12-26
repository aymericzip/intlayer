import { describe, expect, it } from 'bun:test';
import { getSettingsSections, isSettingsAdmin } from './settingsSections';

const getSectionIds = (...parameters: Parameters<typeof getSettingsSections>) =>
  getSettingsSections(...parameters).map((section) => section.id);

describe('getSettingsSections', () => {
  it('hides the danger zone from members', () => {
    expect(getSectionIds('project', ['project_user'])).toEqual([
      'general',
      'members',
      'access-keys',
      'configuration',
      'ai',
      'repository',
      'usage',
    ]);
    expect(getSectionIds('organization')).toEqual([
      'general',
      'members',
      'plan',
      'security',
      'email',
    ]);
  });

  it('ends with the danger zone for admins', () => {
    expect(getSectionIds('project', ['project_admin']).at(-1)).toBe(
      'danger-zone'
    );
    expect(getSectionIds('organization', ['admin']).at(-1)).toBe('danger-zone');
  });
});

describe('isSettingsAdmin', () => {
  it('gives the projects to the organization admins, not the reverse', () => {
    expect(isSettingsAdmin('project', ['org_admin'])).toBe(true);
    expect(isSettingsAdmin('organization', ['project_admin'])).toBe(false);
  });
});
