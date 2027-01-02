import type OAuth2Server from '@node-oauth/oauth2-server';
import type { AuthenticateOptions } from '@node-oauth/oauth2-server';
import {
  getAccessToken,
  getClient,
  getUserFromClient,
  saveToken,
  verifyScope,
} from '@services/oAuth2.service';

export const ACCESS_TOKEN_EXPIRES_IN = 60 * 60 * 24 * 7; // 7 days

// Sliding refresh: when an access token is used and its remaining lifetime
// drops below this threshold, push the expiry back to a full
// ACCESS_TOKEN_EXPIRES_IN window. Keeps actively-used tokens alive without
// minting a new one on every request.
export const ACCESS_TOKEN_REFRESH_THRESHOLD = 60 * 60 * 24; // 1 day

export const getTokenExpireAt = () =>
  new Date(Date.now() + ACCESS_TOKEN_EXPIRES_IN * 1000);

/**
 * Expiry of a stored token. Tokens older than the storage of their expiry have
 * none: they last a full window from their creation.
 */
export const getStoredTokenExpiresAt = ({
  accessTokenExpiresAt,
  createdAt,
}: {
  accessTokenExpiresAt?: Date | null;
  createdAt?: Date;
}): Date =>
  accessTokenExpiresAt ??
  new Date((createdAt?.getTime() ?? 0) + ACCESS_TOKEN_EXPIRES_IN * 1000);

/** Whether a token still valid is close enough to its expiry to extend it. */
export const shouldExtendOAuth2Token = (expiresAt: Date | string): boolean => {
  const remainingMs = new Date(expiresAt).getTime() - Date.now();
  return remainingMs > 0 && remainingMs < ACCESS_TOKEN_REFRESH_THRESHOLD * 1000;
};

export const authenticateOptions: AuthenticateOptions = {
  scope: undefined,
  addAcceptedScopesHeader: undefined,
  addAuthorizedScopesHeader: undefined,
  allowBearerTokensInQueryString: undefined,
};

export const getAuthModel = (): OAuth2Server.ClientCredentialsModel => ({
  getClient,
  saveToken,
  getUserFromClient,
  verifyScope,
  getAccessToken,
});
