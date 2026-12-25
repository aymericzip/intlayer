import { getSiteFeaturesAPI } from '@intlayer/api/siteFeatures';

/**
 * Site features API of a Studio instance, with the browser session of the user.
 *
 * @param backendUrl - Origin of the backend of the Studio instance.
 */
export const getStudioAPI = (
  backendUrl: string
): ReturnType<typeof getSiteFeaturesAPI> =>
  getSiteFeaturesAPI({}, { studio: { backendURL: backendUrl } });
