type SettingsSectionLabelKey =
  | 'general'
  | 'members'
  | 'accessKeys'
  | 'configuration'
  | 'ai'
  | 'repository'
  | 'usage'
  | 'plan'
  | 'security'
  | 'email'
  | 'audience'
  | 'signals'
  | 'funnels'
  | 'dangerZone';

export type SettingsSectionDefinition = {
  /** Stable id, also used as the URL hash (`#members`). */
  id: string;
  /** Key of `sections` in the `settings-section-layout` dictionary. */
  labelKey: SettingsSectionLabelKey;
  /** Name of an icon of the sidebar `iconMap`. */
  icon: string;
  /** Shown to the admins of the project or organization only. */
  isAdminOnly?: boolean;
  /** `danger` renders the entry in the error color. */
  tone?: 'danger';
};

export const DANGER_ZONE_SECTION = {
  id: 'danger-zone',
  labelKey: 'dangerZone',
  icon: 'TriangleAlert',
  isAdminOnly: true,
  tone: 'danger',
} as const satisfies SettingsSectionDefinition;

/**
 * Sections of each settings page, in display order. Shared by the dashboard
 * sidebar, which links to them, and the pages, which render them.
 */
export const SETTINGS_SECTIONS = {
  project: [
    { id: 'general', labelKey: 'general', icon: 'Settings' },
    { id: 'members', labelKey: 'members', icon: 'Users' },
    { id: 'access-keys', labelKey: 'accessKeys', icon: 'KeyRound' },
    {
      id: 'configuration',
      labelKey: 'configuration',
      icon: 'SlidersHorizontal',
    },
    { id: 'ai', labelKey: 'ai', icon: 'Sparkles' },
    { id: 'repository', labelKey: 'repository', icon: 'GitBranch' },
    { id: 'usage', labelKey: 'usage', icon: 'BarChart3' },
    DANGER_ZONE_SECTION,
  ],
  organization: [
    { id: 'general', labelKey: 'general', icon: 'Settings' },
    { id: 'members', labelKey: 'members', icon: 'Users' },
    { id: 'plan', labelKey: 'plan', icon: 'CreditCard' },
    { id: 'security', labelKey: 'security', icon: 'ShieldCheck' },
    { id: 'email', labelKey: 'email', icon: 'Mail' },
    DANGER_ZONE_SECTION,
  ],
} as const satisfies Record<string, readonly SettingsSectionDefinition[]>;

export type SettingsScope = keyof typeof SETTINGS_SECTIONS;

export type SettingsSectionId<Scope extends SettingsScope> =
  (typeof SETTINGS_SECTIONS)[Scope][number]['id'];

export type SettingsSection<Scope extends SettingsScope = SettingsScope> = Omit<
  SettingsSectionDefinition,
  'id'
> & { id: SettingsSectionId<Scope> };

/** An organization admin manages every project of the organization. */
const ADMIN_ROLES: Record<SettingsScope, readonly string[]> = {
  project: ['project_admin', 'org_admin', 'admin'],
  organization: ['org_admin', 'admin'],
};

/** Whether the roles give admin access to the project or organization. */
export const isSettingsAdmin = (
  scope: SettingsScope,
  roles: readonly string[] = []
): boolean => ADMIN_ROLES[scope].some((role) => roles.includes(role));

/** Sections of a settings page that the roles give access to. */
export const getSettingsSections = <Scope extends SettingsScope>(
  scope: Scope,
  roles?: readonly string[]
): SettingsSection<Scope>[] => {
  const sections: readonly SettingsSection<Scope>[] = SETTINGS_SECTIONS[scope];
  const isAdmin = isSettingsAdmin(scope, roles);

  return sections.filter((section) => !section.isAdminOnly || isAdmin);
};
