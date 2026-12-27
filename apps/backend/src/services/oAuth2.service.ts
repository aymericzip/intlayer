import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { Client } from '@node-oauth/oauth2-server';
import { OAuth2AccessTokenModel } from '@schemas/oAuth2.schema';
import { ProjectModel } from '@schemas/project.schema';
import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import { GenericError } from '@utils/errors';
import { isIpAllowed } from '@utils/ipAccess';
import { mapOrganizationToAPI } from '@utils/mapper/organization';
import { mapProjectToAPI } from '@utils/mapper/project';
import { mapUserToAPI } from '@utils/mapper/user';
import {
  getAccessKeyLocales,
  getMemberAccessConstraints,
} from '@utils/memberAccess';
import { getTokenExpireAt, shouldExtendOAuth2Token } from '@utils/oAuth2';
import {
  LEGACY_ACCESS_KEY_PERMISSIONS,
  type Permission,
  getSessionRoles,
} from '@utils/permissions';
import type { Types } from 'mongoose';
import type { OAuth2Token } from '@/types/oAuth2.types';
import type { Organization } from '@/types/organization.types';
import type {
  OAuth2Access,
  OAuth2AccessContext,
  Project,
  ProjectDocument,
} from '@/types/project.types';
import type { User, UserAPI, UserDocument } from '@/types/user.types';
import type { Token } from '../schemas/oAuth2.schema';
import { getOrganizationById } from './organization.service';
import { getUserById } from './user.service';

/**
 * Function to generate client credentials
 *
 * @returns The client id and client secret
 */
export const generateClientCredentials = (): {
  clientId: string;
  clientSecret: string;
} => {
  const clientId = randomBytes(16).toString('hex'); // Generate a 16 character hexadecimal string
  const clientSecret = randomBytes(32).toString('hex'); // Generate a 32 character hexadecimal string

  return { clientId, clientSecret };
};

/**
 * Whether an access key is past its optional `expiresAt` date.
 *
 * @param accessKey - The access key to check.
 * @param now - Reference date, defaults to the current date.
 * @returns True when the key has an expiry date in the past.
 */
export const isAccessKeyExpired = (
  accessKey: Pick<OAuth2Access, 'expiresAt'>,
  now: Date = new Date()
): boolean =>
  Boolean(accessKey.expiresAt) &&
  new Date(accessKey.expiresAt as Date).getTime() <= now.getTime();

/**
 * Refuses a client outside the addresses an access key is limited to.
 *
 * @param accessKey - The access key.
 * @param clientIp - Address of the client, from `getTrustedClientIp`.
 * @throws GenericError `ACCESS_KEY_IP_NOT_ALLOWED`.
 */
export const assertAccessKeyIpAllowed = (
  accessKey: Pick<OAuth2Access, 'allowedIpAddresses'>,
  clientIp: string
): void => {
  if (!isIpAllowed(clientIp, accessKey.allowedIpAddresses)) {
    throw new GenericError('ACCESS_KEY_IP_NOT_ALLOWED');
  }
};

/**
 * Permissions an access key restricts its sessions to. A legacy key (grants
 * not enforced) keeps its creator's permissions, except database access,
 * which a key only gets when its grants list it (spec §10.2.1, finding 3).
 *
 * @param accessKey - The access key.
 * @returns The enforced grants.
 */
export const getAccessKeyEnforcedPermissions = (
  accessKey: Pick<OAuth2Access, 'grants' | 'grantsEnforced'>
): Permission[] =>
  accessKey.grantsEnforced
    ? (accessKey.grants as Permission[])
    : LEGACY_ACCESS_KEY_PERMISSIONS;

/**
 * Method to get the client and the project
 *
 * @param clientId - The client id
 * @param clientSecret - The client secret
 * @returns The an object containing the client, the rights and the project or false if not found
 */
export const getClientAndProjectByClientId = async (
  clientId: string
): Promise<
  | {
      client: Client;
      oAuth2Access: OAuth2Access;
      project: ProjectDocument;
      grants: Token['grants'];
    }
  | false
> => {
  const project = await ProjectModel.findOne({
    'oAuth2Access.clientId': String(clientId),
  });

  if (!project) {
    return false;
  }

  const oAuth2Access = project.oAuth2Access.find(
    (access) => access.clientId === clientId
  );

  if (!oAuth2Access || isAccessKeyExpired(oAuth2Access)) {
    return false;
  }

  const formattedClient: Client = {
    id: oAuth2Access.clientId,
    clientId,
    clientSecret: oAuth2Access.clientSecret,
    grants: ['client_credentials'],
  };

  return {
    client: formattedClient,
    oAuth2Access,
    grants: oAuth2Access.grants,
    project,
  };
};

/**
 * Compares a stored secret with a received one in constant time, so the
 * response time does not reveal how many leading characters match.
 *
 * @param storedSecret - The secret kept in the database.
 * @param receivedSecret - The secret sent by the client.
 */
const isSameSecret = (
  storedSecret: string,
  receivedSecret: string
): boolean => {
  const storedBuffer = Buffer.from(storedSecret);
  const receivedBuffer = Buffer.from(receivedSecret);

  // Length is checked first: `timingSafeEqual` throws on a mismatch.
  return (
    storedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(storedBuffer, receivedBuffer)
  );
};

/**
 * Get the client and verify that the client secret is correct
 *
 * @param clientId - The client id
 * @param clientSecret - The client secret
 * @returns The client or false if not found
 */
export const getClient = async (
  clientId: string,
  clientSecret: string
): Promise<Client | false> => {
  const result = await getClientAndProjectByClientId(clientId);

  if (!result) {
    return false;
  }

  const { client } = result;

  if (
    !client?.clientSecret ||
    typeof clientSecret !== 'string' ||
    !isSameSecret(client.clientSecret, clientSecret)
  ) {
    return false;
  }

  return client;
};

/**
 * Format an OAuth2Token
 *
 * @param token - The token to format
 * @param client - The client
 * @param user - The user
 * @param project - The project
 * @param organization - The organization
 * @param grants - The grants
 * @returns The formatted token
 */
export const formatOAuth2Token = (
  token: Token,
  client: Client,
  user: UserAPI,
  project: Project,
  organization: Organization,
  grants: Token['grants']
): OAuth2Token => {
  const { clientId, userId, ...restToken } = token;

  if (String(userId) !== String(user.id)) {
    throw new GenericError('USER_ID_MISMATCH');
  }

  const formattedToken: OAuth2Token = {
    ...restToken,
    client,
    user: mapUserToAPI(user),
    organization: mapOrganizationToAPI(organization),
    project: mapProjectToAPI(project),
    accessToken: token.accessToken,
    accessTokenExpiresAt: token.accessTokenExpiresAt ?? new Date('999-99-99'),
    grants,
  };

  return formattedToken;
};

/**
 * Format a auth token for the database
 *
 * @param token - The oAuth2 token to format
 * @param clientId - The client ID
 * @param userId - The user ID
 * @returns
 */
export const formatDBToken = (
  token: OAuth2Token,
  clientId: Client['id'],
  userId: User['id'] | string
): Token => {
  const formattedToken: Token = {
    id: token.id,
    clientId: clientId,
    userId: userId as Types.ObjectId,
    accessToken: token.accessToken,
    expiresIn: token.accessTokenExpiresAt ?? getTokenExpireAt(),
  };

  return formattedToken;
};

/**
 * Method to save the token
 *
 * @param token - The token
 * @param client - The client
 * @param user - The user
 * @returns The saved token or false if not saved
 */
export const saveToken = async (
  token: OAuth2Token,
  client: Client,
  user: UserAPI
): Promise<OAuth2Token | false> => {
  const formattedAccessToken: Token = formatDBToken(token, client.id, user.id);

  const result = await OAuth2AccessTokenModel.create(formattedAccessToken);

  if (!result) {
    return false;
  }

  const result2 = await getClientAndProjectByClientId(result.clientId);

  if (!result2) {
    return false;
  }

  const { project } = result2;

  const organization = await getOrganizationById(project.organizationId);

  if (!organization) {
    return false;
  }

  const formattedResult = formatOAuth2Token(
    formattedAccessToken,
    client,
    user,
    project,
    organization,
    token.rights
  );
  return formattedResult;
};

/**
 * Sliding-refresh: push the token's expiry forward when it has been used
 * within the refresh threshold. Idempotent and cheap when no extension is due.
 */
export const extendOAuth2AccessToken = async (
  accessToken: string
): Promise<Date> => {
  const nextExpiresAt = getTokenExpireAt();
  await OAuth2AccessTokenModel.updateOne(
    { accessToken: String(accessToken) },
    { $set: { accessTokenExpiresAt: nextExpiresAt, expiresIn: nextExpiresAt } }
  );
  return nextExpiresAt;
};

/**
 * Method to get the access token
 *
 * @param accessToken - The access token
 * @returns The access token or false if not found
 */
export const getAccessToken = async (
  accessToken: string
): Promise<OAuth2Token | false> => {
  const token = await OAuth2AccessTokenModel.findOne({
    accessToken: String(accessToken),
  });

  if (!token) {
    return false;
  }

  // Slide the expiry forward when this active token is approaching its
  // deadline so a long-lived integration doesn't have to re-authenticate.
  const currentExpiresAt = token.accessTokenExpiresAt ?? token.expiresIn;
  if (currentExpiresAt && shouldExtendOAuth2Token(currentExpiresAt)) {
    const nextExpiresAt = await extendOAuth2AccessToken(accessToken);
    token.accessTokenExpiresAt = nextExpiresAt;
    token.expiresIn = nextExpiresAt;
  }

  const { userId, clientId } = token;

  const user = await getUserById(userId);

  if (!user) {
    return false;
  }

  const result = await getClientAndProjectByClientId(clientId);

  if (!result) {
    return false;
  }

  const { client, project, grants } = result;

  const organization = await getOrganizationById(project.organizationId);

  if (!organization) {
    return false;
  }

  const formattedAccessToken = formatOAuth2Token(
    token,
    client,
    mapUserToAPI(user),
    project,
    organization,
    grants
  );

  return formattedAccessToken;
};

/**
 * Method to get the user from the client
 *
 * @param client - The client
 * @returns The user or false if not found
 */
export const getUserFromClient = async (
  client: Client
): Promise<UserDocument | false> => {
  const response = await getClientAndProjectByClientId(client.id);

  if (!response) {
    return false;
  }

  const { userId } = response.oAuth2Access;

  if (!userId) {
    return false;
  }

  const user = await getUserById(userId);

  return user ?? false;
};

/**
 * Method to verify the permissions (grants)
 *
 * @param token - The token
 * @param scope - The scope
 * @returns True if the token has the required scope, false otherwise
 */
export const verifyScope = async (
  _token: OAuth2Token,
  _scope: string[]
): Promise<boolean> => {
  // Implement the verification of scopes if necessary
  return true;
};

/**
 * Validate OAuth2 access token and return user context
 */
export const validateOAuth2AccessToken = async (
  accessToken: string
): Promise<Token> => {
  try {
    const token = await OAuth2AccessTokenModel.findOne({
      accessToken,
    });

    if (!token) {
      throw new GenericError('INVALID_ACCESS_TOKEN');
    }

    // Check if token is expired
    if (new Date() > new Date(token.expiresIn)) {
      throw new GenericError('EXPIRED_ACCESS_TOKEN');
    }

    return ensureMongoDocumentToObject(token);
  } catch (_error) {
    throw new GenericError('INVALID_ACCESS_TOKEN');
  }
};

/**
 * Reads the session context of a validated access token.
 *
 * @param token - The validated token.
 * @param clientIp - Address of the client, checked on every request: a token
 * outlives the request that issued it.
 * @throws GenericError `ACCESS_KEY_IP_NOT_ALLOWED` outside the key's addresses.
 */
export const getOAuth2AccessTokenContext = async (
  token: Token,
  clientIp: string
): Promise<OAuth2AccessContext> => {
  const { userId, clientId } = token;

  const user = await getUserById(String(userId));

  const result = await getClientAndProjectByClientId(clientId);

  if (!result) {
    throw new GenericError('INVALID_ACCESS_TOKEN');
  }

  const { project, grants, oAuth2Access } = result;

  assertAccessKeyIpAllowed(oAuth2Access, clientIp);

  const organization = await getOrganizationById(project.organizationId);

  const userAPI = user ? mapUserToAPI(user) : undefined;
  const projectAPI = project ? mapProjectToAPI(project) : undefined;
  const organizationAPI = organization
    ? mapOrganizationToAPI(organization)
    : undefined;

  return {
    accessToken: token.accessToken,
    user: userAPI,
    project: projectAPI,
    organization: organizationAPI,
    grants,
    permissions: getAccessKeyEnforcedPermissions(oAuth2Access),
    allowedEnvironmentIds:
      (oAuth2Access as OAuth2Access).allowedEnvironmentIds ?? null,
    allowedLocales: getAccessKeyLocales(
      (oAuth2Access as OAuth2Access).allowedLocales,
      getMemberAccessConstraints(project, String(userId)).allowedLocales,
      getSessionRoles({
        user: userAPI,
        project: projectAPI,
        organization: organizationAPI,
      })
    ),
    accessKeyId: String(clientId),
  };
};
