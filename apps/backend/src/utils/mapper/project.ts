import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import { removeObjectKeys } from '@utils/removeObjectKeys';
import type {
  Environment,
  EnvironmentAPI,
  Project,
  ProjectAPI,
  ProjectConfiguration,
} from '@/types/project.types';

/**
 * Sentinel ID used for the virtual "production" environment when the project
 * has no DB-persisted default environment. The frontend uses this value to
 * identify production and route the selection to the null-env reset endpoint.
 *
 * Safe to use as a sentinel because MongoDB ObjectIds are 24-char hex strings.
 */
export const PRODUCTION_ENV_SENTINEL_ID = 'production';

/**
 * Sanitizes the AI configuration by removing the API key and adding a flag.
 * @param apiKey - The API key to mask.
 * @returns The masked API key.
 */
const maskApiKey = (apiKey: string): string => {
  if (apiKey.length <= 8) return '*'.repeat(apiKey.length);
  const prefix = apiKey.slice(0, 8);
  const suffix = apiKey.slice(-4);
  const masked = '*'.repeat(Math.max(apiKey.length - 12, 8));
  return `${prefix}${masked}${suffix}`;
};

const sanitizeAIConfig = (
  aiConfig?: ProjectConfiguration['ai']
): ProjectConfiguration['ai'] => {
  if (!aiConfig) {
    return aiConfig;
  }

  const { apiKey, ...rest } = aiConfig;
  return {
    ...rest,
    apiKey: apiKey ? maskApiKey(apiKey) : undefined,
  };
};

/**
 * Sanitizes the project configuration by removing sensitive data.
 * @param configuration - The project configuration to sanitize.
 * @returns The sanitized project configuration.
 */
const sanitizeProjectConfiguration = (
  configuration?: Project['configuration']
): Project['configuration'] => {
  if (!configuration) {
    return configuration;
  }

  return {
    ...configuration,
    ai: sanitizeAIConfig(configuration.ai),
  };
};

/**
 * Maps an environment, plain or subdocument, to an API response. Its AI key
 * is masked.
 *
 * @param environment - The environment to map.
 */
export const mapEnvironmentToAPI = (
  environment: Environment | EnvironmentAPI
): EnvironmentAPI => {
  const environmentObject = ensureMongoDocumentToObject(
    environment
  ) as unknown as EnvironmentAPI & { _id?: unknown };

  return {
    ...environmentObject,
    // Subdocuments expose _id before the toJSON transform; normalise to id
    id: String(environmentObject._id ?? environmentObject.id),
    configuration: sanitizeProjectConfiguration(
      environmentObject.configuration
    ),
  } as EnvironmentAPI;
};

/** Options of {@link mapProjectToAPI}. */
type MapProjectToAPIOptions = {
  /**
   * ID of the user whose own access keys keep a readable `clientSecret`. Only
   * for a browser session allowed to manage the project's access keys (see
   * `mapSessionToAPI`). A key acts as the user who created it, so the secrets
   * of other members are always masked.
   *
   * Default: every secret is masked.
   */
  revealAccessKeySecretsOf?: string;
};

/** Characters of an access key secret left visible, to tell keys apart. */
const VISIBLE_SECRET_PREFIX_LENGTH = 4;

/** Masked part of an access key secret. */
const MASKED_SECRET_SUFFIX = '*'.repeat(16);

/**
 * Masks an access key secret. Idempotent, and the result ends with `*`, which
 * the dashboard reads as "not copyable".
 *
 * @param clientSecret - The secret to mask.
 */
export const maskAccessKeySecret = (clientSecret: string): string =>
  `${clientSecret.slice(0, VISIBLE_SECRET_PREFIX_LENGTH)}${MASKED_SECRET_SUFFIX}`;

/**
 * Removes credentials that must never leave the server: the live bearer
 * tokens of each access key and the repo-scoped git provider token, and masks
 * the access key secrets, except those of `revealAccessKeySecretsOf`.
 * Also drops the internal bookkeeping: expiration emails of each access key,
 * application captures.
 * Services needing them re-read the project from the DB.
 */
const removeProjectCredentials = (
  project: ProjectAPI,
  { revealAccessKeySecretsOf }: MapProjectToAPIOptions
) => ({
  ...removeObjectKeys(project, ['isFrameworkDeclared', 'applicationCheckedAt']),
  oAuth2Access: (project.oAuth2Access ?? []).map((accessKey) => {
    const publicAccessKey = removeObjectKeys(accessKey, [
      'accessToken',
      'expirationReminderSentAt',
      'expirationNoticeSentAt',
    ]);

    const isRevealed =
      Boolean(revealAccessKeySecretsOf) &&
      String(accessKey.userId) === revealAccessKeySecretsOf;

    if (isRevealed || !accessKey.clientSecret) {
      return publicAccessKey;
    }

    return {
      ...publicAccessKey,
      clientSecret: maskAccessKeySecret(accessKey.clientSecret),
    };
  }),
  repository:
    project.repository && removeObjectKeys(project.repository, ['token']),
});

/**
 * Maps a project to an API response. Access key secrets are masked, except
 * those of the user given as `options.revealAccessKeySecretsOf`.
 *
 * @param project - The project to map.
 * @param options - The user whose access key secrets stay readable.
 * @returns The project mapped to an API response.
 */
export const mapProjectToAPI = <T extends Project | ProjectAPI | null>(
  project?: T,
  options: MapProjectToAPIOptions = {}
): T extends null ? null : ProjectAPI => {
  if (!project) {
    return null as any;
  }

  const projectObject = ensureMongoDocumentToObject(
    project
  ) as unknown as ProjectAPI;

  // Sanitize configuration to remove sensitive API key
  if (projectObject.configuration) {
    projectObject.configuration = sanitizeProjectConfiguration(
      projectObject.configuration
    );
  }

  // Sanitize per-environment AI keys
  const rawEnvironments = projectObject.environments ?? [];

  const mappedEnvironments: EnvironmentAPI[] =
    rawEnvironments.map(mapEnvironmentToAPI);

  const hasDefaultEnvironment = mappedEnvironments.some(
    (environment) => environment.isDefault
  );

  // Production is the canonical default. If no DB environment is marked as
  // default, inject a virtual production entry so the frontend always has a
  // baseline to display and migrate to/from.
  if (!hasDefaultEnvironment) {
    mappedEnvironments.unshift({
      id: PRODUCTION_ENV_SENTINEL_ID,
      name: 'production',
      isDefault: true,
    } as unknown as EnvironmentAPI);
  }

  projectObject.environments = mappedEnvironments;

  return removeProjectCredentials(projectObject, options) as any;
};

/**
 * Formats an array of projects for API response. Removes sensitive information
 * and masks the access key secrets.
 * @param projects - The array of project objects to format.
 * @returns The formatted array of user objects.
 */
export const mapProjectsToAPI = (
  projects: (Project | ProjectAPI)[]
): ProjectAPI[] =>
  projects
    .map((project) => mapProjectToAPI(project))
    .filter(Boolean) as ProjectAPI[];
