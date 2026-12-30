import type { getProjectAPI } from '@intlayer/api';
import { isPackageInstalled } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';

/** Sections of the Studio sidebar a configuration push shows or hides. */
export type SidebarSections = Required<
  NonNullable<
    Parameters<
      ReturnType<typeof getProjectAPI>['pushProjectConfiguration']
    >[0]['sidebarSections']
  >
>;

/** Sections that need their own access key rights. */
const PROJECT_FEATURES = [
  'database',
  'flags',
  'experiments',
  'analytics',
] as const satisfies readonly (keyof SidebarSections)[];

/** Studio feature that needs its own access key rights. */
export type ProjectFeature = (typeof PROJECT_FEATURES)[number];

/**
 * Studio sections the configuration declares, shown by default in the sidebar.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const detectSidebarSections = ({
  database,
  flags,
  experiments,
  editor,
  analytics,
}: IntlayerConfig): SidebarSections => ({
  database: database !== undefined,
  variants: Object.values(database?.tables ?? {}).some((table) =>
    Boolean(table.variants)
  ),
  flags: flags !== undefined,
  experiments: experiments !== undefined,
  editor: editor?.enabled === true,
  // Already `false` when `@intlayer/analytics` is not installed
  analytics: analytics?.enabled === true,
});

/**
 * Features the project uses or is about to: the declared sections, and the
 * installed packages. The login page checks the matching rights of a new
 * access key.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @returns The features in use, empty when there is none.
 */
export const detectProjectFeatures = (
  configuration: IntlayerConfig
): ProjectFeature[] => {
  const { baseDir } = configuration.system;
  const sections = detectSidebarSections(configuration);

  const usage: Record<ProjectFeature, boolean> = {
    ...sections,
    database: sections.database || isPackageInstalled('@intlayer/db', baseDir),
    // `analytics.enabled` often depends on `NODE_ENV`: the package tells more
    analytics:
      sections.analytics || isPackageInstalled('@intlayer/analytics', baseDir),
  };

  return PROJECT_FEATURES.filter((feature) => usage[feature]);
};
