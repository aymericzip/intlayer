import { getInsertion } from '@intlayer/core/interpreter';
import { logger } from '@logger';
import { errorData } from '@utils/errors/errorCodes';
import { APIError } from 'better-auth/api';

type OAuthProviderEnvironment = {
  /** Provider name shown to the user. */
  name: string;
  /** Environment variable holding the OAuth application client id. */
  clientIdVariable: string;
  /** Environment variable holding the OAuth application client secret. */
  clientSecretVariable: string;
};

/**
 * Environment variables each OAuth application is read from, keyed by the
 * better-auth provider id (`socialProviders` in `getAuth`, plus the generic
 * forges of `getForgeOAuthProviders`).
 */
const OAUTH_PROVIDER_ENVIRONMENTS = {
  google: {
    name: 'Google',
    clientIdVariable: 'GOOGLE_CLIENT_ID',
    clientSecretVariable: 'GOOGLE_CLIENT_SECRET',
  },
  github: {
    name: 'GitHub',
    clientIdVariable: 'GITHUB_CLIENT_ID',
    clientSecretVariable: 'GITHUB_CLIENT_SECRET',
  },
  atlassian: {
    name: 'Bitbucket (Atlassian)',
    clientIdVariable: 'ATLASSIAN_CLIENT_ID',
    clientSecretVariable: 'ATLASSIAN_CLIENT_SECRET',
  },
  gitlab: {
    name: 'GitLab',
    clientIdVariable: 'GITLAB_CLIENT_ID',
    clientSecretVariable: 'GITLAB_CLIENT_SECRET',
  },
  linkedin: {
    name: 'LinkedIn',
    clientIdVariable: 'LINKEDIN_CLIENT_ID',
    clientSecretVariable: 'LINKEDIN_CLIENT_SECRET',
  },
  microsoft: {
    name: 'Microsoft',
    clientIdVariable: 'MICROSOFT_CLIENT_ID',
    clientSecretVariable: 'MICROSOFT_CLIENT_SECRET',
  },
  codeberg: {
    name: 'Codeberg',
    clientIdVariable: 'CODEBERG_CLIENT_ID',
    clientSecretVariable: 'CODEBERG_CLIENT_SECRET',
  },
  gitee: {
    name: 'Gitee',
    clientIdVariable: 'GITEE_CLIENT_ID',
    clientSecretVariable: 'GITEE_CLIENT_SECRET',
  },
} as const satisfies Record<string, OAuthProviderEnvironment>;

type OAuthProviderId = keyof typeof OAUTH_PROVIDER_ENVIRONMENTS;

/**
 * better-auth endpoints that redirect to an OAuth provider: social providers
 * read `body.provider`, generic OAuth providers `body.providerId`.
 */
const OAUTH_REDIRECT_AUTH_PATHS: ReadonlySet<string> = new Set([
  '/sign-in/social',
  '/link-social',
  '/sign-in/oauth2',
  '/oauth2/link',
]);

const isOAuthProviderId = (providerId: string): providerId is OAuthProviderId =>
  Object.hasOwn(OAUTH_PROVIDER_ENVIRONMENTS, providerId);

/** Provider id requested by an OAuth sign-in or link request body. */
const getRequestedProviderId = (body: unknown): string | undefined => {
  if (typeof body !== 'object' || body === null) return undefined;

  const { provider, providerId } = body as {
    provider?: unknown;
    providerId?: unknown;
  };
  const requestedProviderId = provider ?? providerId;

  return typeof requestedProviderId === 'string'
    ? requestedProviderId
    : undefined;
};

/**
 * Refuses an OAuth sign-in or account link up front when the provider's OAuth
 * application is not configured on the server.
 *
 * Runs as a better-auth `before` hook: without it, better-auth crashes on the
 * missing client id ("OAuth provider requires clientId") and the dashboard
 * only shows a generic authentication failure.
 *
 * @param path - The better-auth endpoint path, e.g. `/link-social`.
 * @param body - The request body, holding the requested provider id.
 * @throws APIError `503 OAUTH_PROVIDER_NOT_CONFIGURED` naming the variables to set.
 */
export const assertOAuthProviderConfiguredForAuthPath = (
  path: string,
  body: unknown
): void => {
  if (!OAUTH_REDIRECT_AUTH_PATHS.has(path)) return;

  const providerId = getRequestedProviderId(body);

  // Unknown providers keep better-auth's own PROVIDER_NOT_FOUND answer
  if (!providerId || !isOAuthProviderId(providerId)) return;

  const { name, clientIdVariable, clientSecretVariable } =
    OAUTH_PROVIDER_ENVIRONMENTS[providerId];

  if (process.env[clientIdVariable] && process.env[clientSecretVariable]) {
    return;
  }

  const { title, message } = errorData.OAUTH_PROVIDER_NOT_CONFIGURED;

  logger.error('OAUTH_PROVIDER_NOT_CONFIGURED', {
    path,
    provider: providerId,
    clientIdVariable,
    clientSecretVariable,
  });

  // `title` is what the dashboard's global toast shows as its heading
  throw new APIError('SERVICE_UNAVAILABLE', {
    code: 'OAUTH_PROVIDER_NOT_CONFIGURED',
    title: title.en,
    message: getInsertion(message.en, {
      provider: name,
      clientIdVariable,
      clientSecretVariable,
    }),
  });
};
