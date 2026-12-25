import type { ProjectConfiguration } from '@intlayer/backend-contract/project';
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
}: Partial<IntlayerConfig>): ProjectConfiguration =>
  ({
    ...sections,
    editor: {
      ...editor,
      applicationURL: auth?.applicationURL,
      // Always sent: an empty list clears the URLs removed from the file
      additionalApplicationURLs: auth?.additionalApplicationURLs ?? [],
      cmsURL: studio?.url,
    },
  }) as ProjectConfiguration;
