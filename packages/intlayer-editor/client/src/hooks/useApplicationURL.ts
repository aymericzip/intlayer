import { getApplicationURLs } from '@intlayer/config/client';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { useIntlayerConfig } from './useIntlayerConfig';

const STORAGE_KEY = 'intlayer:editor:application-url';

/**
 * URL to open among those of the application: the selected one while the
 * configuration still lists it, else the main one.
 *
 * @param applicationURLs - URLs of the application, the main one first.
 * @param selectedURL - URL selected by the user, `null` without a choice.
 */
export const resolveApplicationURL = (
  applicationURLs: readonly string[],
  selectedURL: string | null
): string | undefined =>
  applicationURLs.find((url) => url === selectedURL) ?? applicationURLs[0];

/**
 * URL the editor opens, for an application served on several URLs. The choice
 * is remembered, and shared by every component using the hook.
 */
export const useApplicationURL = () => {
  const applicationURLs = getApplicationURLs(useIntlayerConfig()?.auth);
  const [selectedURL, selectApplicationURL] = usePersistedStore<string | null>(
    STORAGE_KEY,
    null
  );

  return {
    applicationURL: resolveApplicationURL(applicationURLs, selectedURL),
    applicationURLs,
    selectApplicationURL,
  };
};
