import type { getProjectAPI } from '@intlayer/api';
import type { IntlayerConfig } from '@intlayer/types/config';

/** Body of `PUT /api/project/configuration`. */
type PushProjectConfigurationBody = Parameters<
  ReturnType<typeof getProjectAPI>['pushProjectConfiguration']
>[0];

/**
 * Configuration pushed to the CMS project.
 *
 * The backend stores the project settings as `editor.applicationURL` and
 * `editor.cmsURL`, the shape every CLI version pushes, so the v10 `auth` and
 * `studio` values are sent under those keys. `auth` itself is left out: the
 * backend has no use for the access key it authenticates with.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @returns The project configuration body, without the sidebar sections
 * and the framework.
 */
export const toProjectConfiguration = (
  configuration: IntlayerConfig
): Omit<PushProjectConfigurationBody, 'sidebarSections' | 'framework'> => {
  const { auth, studio, editor, ...sections } = configuration;

  return {
    ...sections,
    editor: {
      ...editor,
      applicationURL: auth?.applicationURL,
      // Always sent: an empty list clears the URLs removed from the file
      additionalApplicationURLs: auth?.additionalApplicationURLs ?? [],
      cmsURL: studio?.url,
    },
    studio: { backendURL: studio?.backendURL },
  } as Omit<PushProjectConfigurationBody, 'sidebarSections' | 'framework'>;
};

/**
 * Remote configuration with an explicit list of other application URLs.
 * Projects pushed before the list existed store none, and the consistency check
 * only compares stored keys: a list added locally would go unnoticed.
 *
 * @param remoteConfiguration - Configuration stored on the CMS project.
 */
export const withAdditionalApplicationURLs = <
  RemoteConfiguration extends { editor?: object },
>(
  remoteConfiguration: RemoteConfiguration
): RemoteConfiguration => ({
  ...remoteConfiguration,
  editor: { additionalApplicationURLs: [], ...remoteConfiguration.editor },
});
