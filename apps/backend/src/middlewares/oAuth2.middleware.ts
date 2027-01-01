import {
  ENVIRONMENT_ID_HEADER,
  PROJECT_ID_HEADER,
} from '@intlayer/backend-contract/cliSessionToken';
import { logger } from '@logger';
import OAuth2Server, {
  Request as OAuthRequest,
  Response as OAuthResponse,
} from '@node-oauth/oauth2-server';
import {
  getCliSessionTokenContext,
  isCliSessionToken,
} from '@services/cliSessionToken.service';
import { getOAuth2AccessTokenContext } from '@services/oAuth2.service';
import { formatSession } from '@utils/auth/getAuth';
import {
  type PublicBrowserTokenContext,
  verifyPublicBrowserToken,
} from '@utils/crypto/publicBrowserToken';
import { type AppError, ErrorHandler, GenericError } from '@utils/errors';
import { getTrustedClientIp } from '@utils/ipAccess';
import {
  ACCESS_TOKEN_EXPIRES_IN,
  authenticateOptions,
  getAuthModel,
} from '@utils/oAuth2';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AuthenticatedOAuth2Token } from '@/types/oAuth2.types';

// Configuration of the OAuth server
const oauth = new OAuth2Server({
  model: getAuthModel(),
  accessTokenLifetime: ACCESS_TOKEN_EXPIRES_IN,
  allowBearerTokensInQueryString: true,
});

// Extend FastifyRequest to include oauth
declare module 'fastify' {
  interface FastifyRequest {
    oauth?: OAuth2Server;
    /**
     * Set when the request carries a valid public browser token. It is not a
     * session: there is no user behind it, and it only authorises the narrow,
     * public capabilities listed in its scopes.
     */
    publicBrowserToken?: PublicBrowserTokenContext;
  }
}

export type RequestWithOAuth2Information = FastifyRequest & {
  oauth: OAuth2Server;
};

export const attachOAuthInstance = async (
  request: FastifyRequest,
  _reply: FastifyReply
) => {
  // Attach the instance OAuth to the requests
  (request as RequestWithOAuth2Information).oauth = oauth;
};

/** Value of a header sent once. */
const getSingleHeader = (
  { headers }: FastifyRequest,
  name: string
): string | undefined => {
  const value = headers[name];

  return (typeof value === 'string' && value.trim()) || undefined;
};

// Middleware to authenticate requests
export const oAuth2Middleware = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<FastifyReply | void> => {
  if (request.session?.authType) {
    // Skip if user is already authenticated (ex: session)
    return;
  }

  try {
    const hasToken = Boolean(request.headers.authorization);

    if (!hasToken) {
      // If the request does not have a token, skip the oAuth2 authentication
      // Necessary because the oAuth2 library will throw an error if the token is not present
      return;
    }

    const bearerToken = request.headers.authorization
      ?.match(/^Bearer\s+(.+)$/i)?.[1]
      ?.trim();

    // Handle public browser tokens — the credential-free path used by browser
    // SDKs. Recognised before the OAuth2 library sees the header, which would
    // otherwise reject it and fail the whole request. No session is created:
    // routes opting into this auth read `request.publicBrowserToken` and check
    // the scope themselves.
    const publicBrowserToken = verifyPublicBrowserToken(bearerToken);

    if (publicBrowserToken) {
      request.publicBrowserToken = publicBrowserToken;
      return;
    }

    const targetProjectId = getSingleHeader(request, PROJECT_ID_HEADER);

    // Handle CLI session tokens (prefixed with "clisession_")
    if (bearerToken && isCliSessionToken(bearerToken)) {
      const sessionContext = await getCliSessionTokenContext(bearerToken, {
        projectId: targetProjectId,
        environmentId: getSingleHeader(request, ENVIRONMENT_ID_HEADER),
      });
      const formattedSession = formatSession(sessionContext);
      request.session = { ...formattedSession, authType: 'oauth2' };
      logger.info(
        'CLI session token authenticated',
        sessionContext.user?.email
      );
      return;
    }

    // Authenticate the request using OAuth2
    const oauthRequest = new OAuthRequest({
      headers: request.headers as Record<string, string>,
      method: request.method,
      query: request.query as Record<string, string>,
      body: request.body as any,
    });
    const oauthResponse = new OAuthResponse(reply.raw);

    const oAuthToken = await (
      request as RequestWithOAuth2Information
    ).oauth.authenticate(oauthRequest, oauthResponse, authenticateOptions);

    // The library returns the token of `getAccessToken` as it is
    const result = getOAuth2AccessTokenContext(
      oAuthToken as AuthenticatedOAuth2Token,
      getTrustedClientIp(request)
    );

    // An access key belongs to one project: never write to it by mistake
    if (targetProjectId && targetProjectId !== String(result.project?.id)) {
      throw new GenericError('PERMISSION_DENIED');
    }

    const formattedSession = formatSession(result);
    request.session = {
      ...formattedSession,
      authType: 'oauth2',
    };

    logger.info(
      'OAuth2 bearer token authenticated',
      formattedSession.user.email
    );
  } catch (error) {
    ErrorHandler.handleAppErrorResponse(reply, error as AppError);

    // Without it, Fastify still runs the route while the reply is being sent
    return reply;
  }
};
