import type {
  AuthConfig,
  CustomAuthConfig,
  StudioConfig,
} from '@intlayer/types/config';

/** Sections of a configuration that can hold the backend URL. */
type BackendURLSections = {
  auth?: CustomAuthConfig;
  studio?: Partial<StudioConfig>;
};

/**
 * Reads the backend URL of a configuration: `auth.backendURL`, else the
 * deprecated `studio.backendURL`.
 *
 * @param configuration - Configuration, resolved or as written by the user.
 * @returns The backend URL, or `undefined` when neither key is set.
 */
export const readBackendURL = (
  configuration: BackendURLSections | undefined
): AuthConfig['backendURL'] =>
  configuration?.auth?.backendURL || configuration?.studio?.backendURL;

/**
 * Writes the backend URL of a configuration to both `auth.backendURL` and the
 * deprecated `studio.backendURL`. Apply it to each configuration before a
 * merge: otherwise the `auth.backendURL` of the defaults would win over a
 * `studio.backendURL` that should override it.
 *
 * @param configuration - Configuration as written by the user.
 * @returns A copy with both keys set, or the configuration itself when it sets
 * no backend URL.
 */
export const syncBackendURL = <Configuration extends BackendURLSections>(
  configuration: Configuration
): Configuration => {
  const backendURL = readBackendURL(configuration);

  if (backendURL === undefined) return configuration;

  return {
    ...configuration,
    auth: { ...configuration.auth, backendURL },
    studio: { ...configuration.studio, backendURL },
  };
};
