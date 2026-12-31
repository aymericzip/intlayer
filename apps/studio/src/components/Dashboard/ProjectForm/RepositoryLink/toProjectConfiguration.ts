import type { ProjectConfiguration } from '@intlayer/backend-contract/project';
import { getApplicationURLs } from '@intlayer/config/client';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * Project settings of a configuration file, in the shape the backend stores:
 * `auth.applicationURL` and `studio.url` under `editor`, as the CLI pushes
 * them. The access key of `auth` is left out.
 */
export const toProjectConfiguration = ({
  auth,
  studio,
  editor,
  ...sections
}: Partial<IntlayerConfig>): ProjectConfiguration => {
  const [applicationURL, ...otherApplicationURLs] = getApplicationURLs(auth);

  return {
    ...sections,
    editor: {
      ...editor,
      applicationURL,
      ...(otherApplicationURLs.length > 0 && { otherApplicationURLs }),
      cmsURL: studio?.url,
    },
  } as ProjectConfiguration;
};
