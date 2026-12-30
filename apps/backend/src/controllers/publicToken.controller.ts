import { isLocalURL } from '@intlayer/config/utils';
import * as analyticsService from '@services/analytics.service';
import { resolveVisitorIdentity } from '@services/analyticsIdentity/visitorIdentity.service';
import {
  type PublicBrowserScope,
  signPublicBrowserToken,
} from '@utils/crypto/publicBrowserToken';
import { type AppError, ErrorHandler } from '@utils/errors';
import { isBotRequest } from '@utils/isBotRequest';
import { isFromProjectDomain } from '@utils/projectApplicationURLs';
import { formatResponse, type ResponseData } from '@utils/responseData';
import type { FastifyReply, FastifyRequest } from 'fastify';

export type CreatePublicBrowserTokenBody = {
  /** The project's public key (`auth.clientId`). */
  clientId?: string;
  /** JWT of the signed-in user, from `identify()`. */
  userToken?: string;
  /** Attributes of the user, from `identify()`. */
  session?: Record<string, unknown>;
  /** Traits of the device, with `analytics.deviceSignature`. */
  deviceSignature?: string;
};

export type CreatePublicBrowserTokenResult = ResponseData<{
  /** `null` when the key is unknown or the origin is not allowed. */
  token: string | null;
  /** Capabilities granted; empty when no token was issued. */
  scopes: PublicBrowserScope[];
  /** Token lifetime in seconds; `0` when no token was issued. */
  expiresIn: number;
}>;

/** Scopes given out of the application domain: reads of public data only. */
const READ_SCOPES: PublicBrowserScope[] = [
  'dictionary:read',
  'databaseRecord:read',
];

type TokenPayload = {
  token: string | null;
  scopes: PublicBrowserScope[];
  expiresIn: number;
};

/**
 * Public — exchanges a project's public `clientId` for a short-lived,
 * narrowly-scoped browser token.
 *
 * This is what lets an app call the Intlayer API straight from the browser with
 * no server route and no server action, the way an analytics SDK does: the page
 * ships only the public project key, and the confidential `clientSecret` never
 * leaves the server.
 *
 * Since the browser holds no secret, the exchange is authorised by the
 * request's `Origin`, which must be on the domain of the application URL of the
 * project or of one of its environments: a project without any gets no token. Local pages (development) and
 * callers without an origin (native apps) get a read-only token.
 *
 * `Origin` is enforced by browsers but freely set by any other HTTP client, so
 * it is a hardening measure, not a security boundary. That is precisely why the
 * granted scopes are limited to append-only writes and to data already public
 * on the page: see `PUBLIC_BROWSER_SCOPES`.
 *
 * The response never distinguishes "unknown key" from "origin not allowed", so
 * the endpoint cannot be used to probe which projects exist.
 */
export const createPublicBrowserToken = async (
  request: FastifyRequest<{ Body: CreatePublicBrowserTokenBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { clientId, userToken, session, deviceSignature } = request.body ?? {};

  const refuse = () =>
    reply.status(200).send(
      formatResponse<TokenPayload>({
        data: { token: null, scopes: [], expiresIn: 0 },
      })
    );

  if (!clientId || isBotRequest(request)) return refuse();

  try {
    const project = await analyticsService.resolveIngestProject({ clientId });

    if (!project) return refuse();

    const origin = request.headers.origin;

    const isApplication = isFromProjectDomain(origin, project.applicationURLs);
    const isReader = !origin || isLocalURL(origin);

    if (project.applicationURLs.length === 0 || (!isApplication && !isReader)) {
      return refuse();
    }

    const { token, scopes, expiresIn } = signPublicBrowserToken(
      String(project.id),
      isApplication ? undefined : READ_SCOPES,
      // Only the pages of the application send events
      isApplication
        ? await resolveVisitorIdentity(request, project, {
            userToken,
            session,
            deviceSignature,
          })
        : undefined
    );

    return reply
      .status(200)
      .send(
        formatResponse<TokenPayload>({ data: { token, scopes, expiresIn } })
      );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
