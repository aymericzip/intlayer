import type { ProjectAPI } from '@intlayer/backend-contract/project';
import type { SidebarSection } from '#hooks/useSidebarSections';

/** Actions of a permission, from the weakest to the strongest. */
export const PERMISSION_ACTIONS = ['read', 'write', 'admin'] as const;

export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];

type PermissionCategoryDefinition = {
  id: string;
  resources: readonly string[];
  /** Sidebar section that hides the category when the user turned it off. */
  sidebarSection?: SidebarSection;
};

/** Resources an access key gives rights to, grouped like the sidebar. */
const PERMISSION_CATEGORIES = [
  { id: 'content', resources: ['dictionary', 'tag', 'glossary'] },
  {
    id: 'database',
    resources: ['databaseSchema', 'databaseRecord'],
    sidebarSection: 'database',
  },
  {
    id: 'development',
    resources: ['flag', 'experiment'],
    sidebarSection: 'flags',
  },
  {
    id: 'insights',
    resources: ['analytics'],
    sidebarSection: 'analytics',
  },
  { id: 'settings', resources: ['project', 'organization', 'user'] },
] as const satisfies readonly PermissionCategoryDefinition[];

export type PermissionCategoryId = (typeof PERMISSION_CATEGORIES)[number]['id'];

export type PermissionResource = {
  resource: string;
  /** Permission of each available action, ex: `{ read: 'flag:read' }`. */
  permissions: Partial<Record<PermissionAction, string>>;
};

export type PermissionCategory = {
  id: PermissionCategoryId;
  resources: PermissionResource[];
  sidebarSection?: SidebarSection;
};

/**
 * Groups permissions by category, then by resource. Empty categories are left
 * out, and a resource without category goes to the settings: a right is never
 * silently dropped.
 *
 * @param permissions - Permissions, ex: `['dictionary:read', 'flag:write']`.
 */
export const groupPermissions = (
  permissions: readonly string[]
): PermissionCategory[] => {
  const resources = new Map<string, PermissionResource>();

  for (const permission of permissions) {
    const [resource, action] = permission.split(':');
    const group = resources.get(resource) ?? { resource, permissions: {} };

    group.permissions[action as PermissionAction] = permission;
    resources.set(resource, group);
  }

  const knownResources: readonly string[] = PERMISSION_CATEGORIES.flatMap(
    (category) => category.resources
  );
  const otherResources = [...resources.values()].filter(
    ({ resource }) => !knownResources.includes(resource)
  );

  return PERMISSION_CATEGORIES.map(
    (
      category: PermissionCategoryDefinition & { id: PermissionCategoryId }
    ) => ({
      id: category.id,
      sidebarSection: category.sidebarSection,
      resources: [
        ...category.resources.flatMap(
          (resource) => resources.get(resource) ?? []
        ),
        ...(category.id === 'settings' ? otherResources : []),
      ],
    })
  ).filter((category) => category.resources.length > 0);
};

/** Rights a key limited to some locales never gets. */
const LOCALE_WIDE_PERMISSIONS: readonly string[] = [
  'dictionary:write',
  'dictionary:admin',
  'glossary:write',
  'glossary:admin',
];

/**
 * Permissions a key can get. A key limited to some locales never writes the
 * dictionaries nor the glossary: it pushes them whole.
 *
 * @param permissions - Permissions of the member creating the key.
 * @param isLocaleRestricted - Whether the key is limited to some locales.
 */
export const getGrantablePermissions = (
  permissions: readonly string[],
  isLocaleRestricted: boolean
): string[] =>
  permissions.filter(
    (permission) =>
      !isLocaleRestricted || !LOCALE_WIDE_PERMISSIONS.includes(permission)
  );

/** Rights each project feature needs: never `admin`, which deletes data. */
const FEATURE_PERMISSIONS = {
  database: [
    'databaseSchema:read',
    'databaseSchema:write',
    'databaseRecord:read',
    'databaseRecord:write',
  ],
  flags: ['flag:read', 'flag:write'],
  experiments: ['experiment:read', 'experiment:write'],
  // The events of the visitors need no right, only the reports do
  analytics: ['analytics:read'],
} as const satisfies Partial<Record<SidebarSection, readonly string[]>>;

/** Feature of a project that needs its own access key rights. */
export type ProjectFeature = keyof typeof FEATURE_PERMISSIONS;

/**
 * Reads the features sent by `intlayer login`. Unknown ones are left out: the
 * CLI may be more recent than Studio.
 *
 * @param features - Comma-separated features, ex: `'database,flags'`.
 */
export const parseProjectFeatures = (
  features: string | undefined
): ProjectFeature[] =>
  (features?.split(',') ?? []).filter((feature): feature is ProjectFeature =>
    Object.hasOwn(FEATURE_PERMISSIONS, feature)
  );

/**
 * Features active in the pushed configuration, whatever the user shows in the
 * sidebar.
 *
 * @param sidebarSections - Sections declared by the pushed configuration.
 */
export const getDeclaredFeatures = (
  sidebarSections: ProjectAPI['sidebarSections']
): ProjectFeature[] =>
  (Object.keys(FEATURE_PERMISSIONS) as ProjectFeature[]).filter(
    (feature) => sidebarSections?.[feature]
  );

/**
 * Rights an access key needs for the given features.
 *
 * @param features - Features the project uses.
 */
export const getFeaturePermissions = (
  features: readonly ProjectFeature[]
): string[] => features.flatMap((feature) => FEATURE_PERMISSIONS[feature]);
