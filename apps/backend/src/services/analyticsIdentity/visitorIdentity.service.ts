import {
  type AnalyticsProfile,
  TEAM_PROFILE,
  type VisitorDevice,
} from '@intlayer/backend-contract/analytics';
import { logger } from '@logger';
import { OrganizationModel } from '@schemas/organization.schema';
import { ProjectModel } from '@schemas/project.schema';
import { UserModel } from '@schemas/user.schema';
import { endUserTokenVerifier } from '@utils/auth/endUserToken';
import { hashAnalyticsIdentifier } from '@utils/crypto/analyticsIdentifier';
import { getVisitorDevice } from '@utils/visitorDevice';
import type { FastifyRequest } from 'fastify';
import type { JWTPayload } from 'jose';
import type { Types } from 'mongoose';
import type { ProjectAnalyticsAuth } from '@/types/project.types';
import { findDeviceMembers, getDeviceHashes } from './teamDevice.service';
import { sanitizeSession } from './visitorSession';

/** Who a visit belongs to, carried by the signed ingest token. */
export type VisitorIdentity = {
  /** {@link TEAM_PROFILE} for the members of the project. */
  profile?: AnalyticsProfile;
  /** Keyed hash of the user of the app: the same on all their devices. */
  userHash?: string;
  /** Attributes of the user, by name. */
  session?: Record<string, string>;
  /** Device, only when the SDK read its traits. */
  device?: VisitorDevice;
};

/** Project fields the identity is resolved with. */
export type IdentityProject = {
  id: Types.ObjectId;
  analyticsAuth?: ProjectAnalyticsAuth[];
};

/** What the SDK sends to the token exchange. */
export type IdentityClaims = {
  /** JWT of the signed-in user, from `identify()`. */
  userToken?: string;
  /** Attributes of the user, from `identify()`. */
  session?: Record<string, unknown>;
  /** Traits of the device, with `analytics.deviceSignature`. */
  deviceSignature?: string;
};

/** Email of a user, when their provider says it is verified. */
export const readVerifiedEmail = (claims: JWTPayload): string | undefined => {
  const isVerified =
    claims.email_verified === true || claims.emailVerified === true;

  return isVerified && typeof claims.email === 'string'
    ? claims.email.trim().toLowerCase()
    : undefined;
};

/** Whether one of the users belongs to the project or its organization. */
const hasProjectMember = async (
  projectId: Types.ObjectId,
  userIds: string[]
): Promise<boolean> => {
  if (userIds.length === 0) return false;

  const membership = {
    $or: [{ membersIds: { $in: userIds } }, { adminsIds: { $in: userIds } }],
  };

  if (await ProjectModel.exists({ _id: projectId, ...membership })) return true;

  const project = await ProjectModel.findById(projectId, {
    organizationId: 1,
  }).lean<{ organizationId: Types.ObjectId } | null>();

  return Boolean(
    project &&
    (await OrganizationModel.exists({
      _id: project.organizationId,
      ...membership,
    }))
  );
};

/** Members the device of the visitor or their verified email points to. */
const findCandidateMembers = async (
  request: FastifyRequest,
  deviceSignature: string | undefined,
  email: string | undefined
): Promise<string[]> => {
  const deviceHashes = getDeviceHashes(request, deviceSignature);
  const [deviceMembers, user] = await Promise.all([
    deviceHashes
      ? findDeviceMembers(deviceHashes, deviceSignature !== undefined)
      : [],
    email
      ? UserModel.findOne({ email }, { _id: 1 }).lean<{
          _id: Types.ObjectId;
        } | null>()
      : null,
  ]);

  return user ? [...deviceMembers, String(user._id)] : deviceMembers;
};

/** Verifies the JWT of the user with the issuers of each environment. */
const verifyUser = async (
  project: IdentityProject,
  userToken: string
): Promise<{ claims?: JWTPayload; identity: VisitorIdentity }> => {
  for (const auth of project.analyticsAuth ?? []) {
    const verification = await endUserTokenVerifier.verify(
      userToken,
      auth.jwt ?? []
    );

    if (verification.status !== 'verified') continue;

    const { subject, issuer, claims } = verification.endUser;

    return {
      claims,
      identity: {
        userHash: hashAnalyticsIdentifier(
          'user',
          String(project.id),
          issuer,
          subject
        ),
      },
    };
  }

  return { identity: {} };
};

/**
 * Tells who a visit belongs to: a member of the project, or a user of the app
 * with their attributes. Anything unverified is ignored, never refused: the visit
 * is then counted as anonymous.
 *
 * @param request - Request of the visitor.
 * @param project - The project visited.
 * @param claims - JWT, attributes and device traits sent by the SDK.
 */
export const resolveVisitorIdentity = async (
  request: FastifyRequest,
  project: IdentityProject,
  { userToken, session, deviceSignature }: IdentityClaims = {}
): Promise<VisitorIdentity> => {
  try {
    const { claims, identity } = userToken
      ? await verifyUser(project, userToken)
      : { claims: undefined, identity: {} };
    const members = await findCandidateMembers(
      request,
      deviceSignature,
      claims && readVerifiedEmail(claims)
    );

    const attributes = claims && sanitizeSession(session);

    return {
      ...identity,
      ...(attributes && { session: attributes }),
      ...((await hasProjectMember(project.id, members)) && {
        profile: TEAM_PROFILE,
      }),
      ...(deviceSignature && {
        device: getVisitorDevice(
          request.headers['user-agent'],
          deviceSignature
        ),
      }),
    };
  } catch (error) {
    logger.warn(
      `[analytics] visitor identity unavailable: ${error instanceof Error ? error.message : String(error)}`
    );
    return {};
  }
};
