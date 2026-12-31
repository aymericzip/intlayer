import {
  DANGER_ZONE_SECTION,
  type SettingsSectionDefinition,
} from './settingsSections';

/**
 * Sections of the Analytics page, in display order. Shared by the dashboard
 * sidebar, which links to them, and the page, which renders them.
 */
const ANALYTICS_SECTIONS = [
  { id: 'audience', labelKey: 'audience', icon: 'Users' },
  { id: 'signals', labelKey: 'signals', icon: 'Target' },
  { id: 'funnels', labelKey: 'funnels', icon: 'Filter' },
  DANGER_ZONE_SECTION,
] as const satisfies readonly SettingsSectionDefinition[];

export type AnalyticsSectionId = (typeof ANALYTICS_SECTIONS)[number]['id'];

type AnalyticsSection = Omit<SettingsSectionDefinition, 'id'> & {
  id: AnalyticsSectionId;
};

/** Sections of the Analytics page that the permissions give access to. */
export const getAnalyticsSections = (
  permissions: readonly string[] = []
): AnalyticsSection[] => {
  const sections: readonly AnalyticsSection[] = ANALYTICS_SECTIONS;
  const canDeleteData = permissions.includes('analytics:admin');

  return sections.filter((section) => !section.isAdminOnly || canDeleteData);
};
