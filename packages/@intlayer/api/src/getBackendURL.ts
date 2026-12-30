import { auth, studio } from '@intlayer/config/built';
import { BACKEND_URL } from '@intlayer/config/defaultValues';
import type { CustomIntlayerConfig } from '@intlayer/types/config';

/**
 * Resolves the backend shared by OAuth and all API domains: `auth.backendURL`,
 * then the deprecated `studio.backendURL`, of the given configuration first.
 */
export const getBackendURL = (
  configuration?: Pick<CustomIntlayerConfig, 'auth' | 'studio'>
): string =>
  configuration?.auth?.backendURL ??
  configuration?.studio?.backendURL ??
  auth?.backendURL ??
  studio?.backendURL ??
  BACKEND_URL;
