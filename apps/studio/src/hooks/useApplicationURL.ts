import {
  getSessionApplicationURLs,
  useSession,
} from '@intlayer/design-system/api';
import { usePersistedStore } from '@intlayer/design-system/hooks';

/**
 * URL of the application selected in the navbar, for a project served on
 * several domains. Remembered for each project and environment.
 *
 * Analytics does not depend on it: its reports have their own domain filter.
 */
export const useApplicationURL = () => {
  const { session } = useSession();
  const applicationURLs = getSessionApplicationURLs(session);
  const scopeId = [session?.project?.id, session?.environment?.id]
    .filter(Boolean)
    .join('-');
  const [selectedURL, selectApplicationURL] = usePersistedStore<string | null>(
    `application-url-${scopeId}`,
    null
  );
  // The selected URL may have left the configuration
  const applicationURL =
    applicationURLs.find((url) => url === selectedURL) ?? applicationURLs[0];

  return { applicationURL, applicationURLs, selectApplicationURL };
};
