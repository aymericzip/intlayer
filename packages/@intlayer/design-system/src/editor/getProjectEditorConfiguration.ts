import type { ProjectConfiguration } from '@intlayer/backend-contract/project';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * Intlayer configuration the visual editor runs with for a CMS project.
 *
 * The backend stores the project settings as `editor.applicationURL` and
 * `editor.cmsURL`, the shape every CLI version pushes. The editor reads the
 * Intlayer configuration shape instead: `auth.applicationURL` and `studio.url`.
 *
 * @param projectConfiguration - Configuration stored on the CMS project.
 * @returns The configuration handed to the editor, or `undefined` without one.
 */
export const getProjectEditorConfiguration = (
  projectConfiguration: ProjectConfiguration | undefined
): IntlayerConfig | undefined => {
  if (!projectConfiguration) return undefined;

  const { editor: projectSettings, ...configuration } = projectConfiguration;

  return {
    ...configuration,
    auth: { applicationURL: projectSettings?.applicationURL },
    studio: { url: projectSettings?.cmsURL },
  } as unknown as IntlayerConfig;
};
