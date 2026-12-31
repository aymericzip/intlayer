import type { getProjectAPI } from '@intlayer/api';
import type { IntlayerConfig } from '@intlayer/types/config';
import { detectSidebarSections } from './detectProjectFeatures';
import { getProjectFramework } from './getProjectFramework';

/** Body of `PUT /api/project/configuration`. */
type PushProjectConfigurationBody = Parameters<
  ReturnType<typeof getProjectAPI>['pushProjectConfiguration']
>[0];

/**
 * Configuration pushed to the CMS project.
 *
 * The backend stores the project settings as `editor.applicationURL` and
 * `editor.cmsURL`, and the backend URL as `studio.backendURL`, the shape every
 * CLI version pushes, so the v10 `auth` and `studio` values are sent under
 * those keys. `auth` itself is left out: the
 * backend has no use for the access key it authenticates with. The issuers of
 * `database.auth` stand for `analytics.auth.jwt` when it is not set, and the
 * domains of the locales are sent as `analytics.domains`.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @returns The project configuration body, without the sidebar sections
 * and the framework.
 */
export const toProjectConfiguration = (
  configuration: IntlayerConfig
): Omit<PushProjectConfigurationBody, 'sidebarSections' | 'framework'> => {
  const { auth, studio, editor, ...sections } = configuration;
  const { analytics, database, routing } = configuration;
  const jwt = analytics?.auth?.jwt ?? database?.auth?.jwt;

  const domains = [...new Set(Object.values(routing?.domains ?? {}))];

  return {
    ...sections,
    editor: {
      ...editor,
      applicationURL: auth?.applicationURL,
      ...(auth?.otherApplicationURLs && {
        otherApplicationURLs: auth.otherApplicationURLs,
      }),
      cmsURL: studio?.url,
    },
    studio: { backendURL: auth?.backendURL },
    ...(analytics && {
      analytics: {
        ...analytics,
        ...(domains.length > 0 && { domains }),
        ...((analytics.auth || jwt) && {
          auth: { ...analytics.auth, jwt: jwt ? [jwt].flat() : [] },
        }),
      },
    }),
  } as Omit<PushProjectConfigurationBody, 'sidebarSections' | 'framework'>;
};

/**
 * Whole body of a project configuration push: the settings, the sidebar
 * sections they declare and the framework.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const toProjectConfigurationPush = (
  configuration: IntlayerConfig
): PushProjectConfigurationBody => ({
  ...toProjectConfiguration(configuration),
  sidebarSections: detectSidebarSections(configuration),
  framework: getProjectFramework(configuration.system.baseDir),
});
