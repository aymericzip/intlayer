import type { FastifyReply, FastifyRequest } from 'fastify';

/** Path the backend serves the bucket's public files under. */
export const S3_ROUTE_PREFIX = '/s3';

/** Key prefix of the assets of the projects. */
export const ASSET_S3_KEY_PREFIX = 'assets/';

/**
 * Key prefixes of the files served publicly: everything else in the bucket
 * stays unreachable through the `/s3` route.
 */
export const PUBLIC_S3_KEY_PREFIXES = [
  'avatars/',
  'reviewer-pictures/',
  'screenshots/',
  ASSET_S3_KEY_PREFIX,
] as const;

/**
 * Whether a key may be served publicly: under a public prefix, with no empty,
 * `.` or `..` segment and no backslash.
 */
export const isPublicS3Key = (key: string): boolean =>
  PUBLIC_S3_KEY_PREFIXES.some((prefix) => key.startsWith(prefix)) &&
  !key.includes('\\') &&
  key
    .split('/')
    .every((segment) => segment !== '' && segment !== '.' && segment !== '..');

/**
 * Renames the bucket URLs of a response payload to the backend's `/s3` route:
 * `${S3_PUBLIC_URL}/avatars/42.jpg` → `${BACKEND_URL}/s3/avatars/42.jpg`.
 *
 * File URLs are still stored with the bucket address, so URLs saved before the
 * `/s3` route keep working and browsers never reach the bucket.
 */
export const rewriteS3Urls = (payload: string): string => {
  const s3PublicUrl = process.env.S3_PUBLIC_URL;
  const backendUrl = process.env.BACKEND_URL;

  if (!s3PublicUrl || !backendUrl) return payload;

  const bucketUrlPrefix = `${s3PublicUrl.replace(/\/+$/, '')}/`;

  if (!payload.includes(bucketUrlPrefix)) return payload;

  return payload.replaceAll(
    bucketUrlPrefix,
    `${backendUrl}${S3_ROUTE_PREFIX}/`
  );
};

/**
 * `onSend` hook applying {@link rewriteS3Urls} to every serialized response.
 * Register it before `@fastify/compress`, which turns payloads into streams.
 */
export const rewriteS3UrlsOnSend = async (
  _request: FastifyRequest,
  reply: FastifyReply,
  payload: unknown
): Promise<unknown> => {
  if (typeof payload !== 'string') return payload;

  const rewrittenPayload = rewriteS3Urls(payload);

  // A forwarded length (better-auth responses) no longer matches
  if (rewrittenPayload !== payload) reply.removeHeader('content-length');

  return rewrittenPayload;
};
