import { studio } from '@intlayer/config/built';
import { BACKEND_URL } from '@intlayer/config/defaultValues';
import type { CustomIntlayerConfig } from '@intlayer/types/config';

/** Resolves the backend shared by OAuth and all API domains. */
export const getBackendURL = (
  configuration?: Pick<CustomIntlayerConfig, 'studio'>
): string =>
  configuration?.studio?.backendURL ?? studio?.backendURL ?? BACKEND_URL;
