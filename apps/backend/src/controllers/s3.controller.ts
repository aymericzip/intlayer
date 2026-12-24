import type { S3Routes } from '@intlayer/backend-contract/s3';
import { COOKIE_NAME } from '@intlayer/config/defaultValues';
import { findLocalizedFilesByS3Key } from '@services/asset.service';
import { getS3Object as readS3Object } from '@services/s3.service';
import { selectLocalizedFile } from '@utils/asset/assetFiles';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler } from '@utils/errors';
import { ASSET_S3_KEY_PREFIX, isPublicS3Key } from '@utils/s3/s3Url';
import type { FastifyReply } from 'fastify';

/**
 * Browsers and CDNs keep a file for an hour, then revalidate it with its
 * ETag. Keys overwritten on upload (avatars, pictures) change within the hour.
 */
const S3_CACHE_CONTROL = 'public, max-age=3600';

/**
 * The file depends on the cookie of the visitor: a shared cache would serve one
 * language to everyone, and the browser must revalidate after a locale change.
 */
const COOKIE_DEPENDENT_CACHE_CONTROL = 'private, no-cache';

/**
 * Uploaded files are served from the API origin: a sandbox keeps an SVG opened
 * directly from running scripts there.
 */
const S3_CONTENT_SECURITY_POLICY =
  "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox";

/** Reads a conditional request date, ignoring malformed values. */
const parseHttpDate = (value: string | undefined): Date | undefined => {
  if (!value) return undefined;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
};

type ServedFile = {
  key: string;
  /** Whether the locale cookie was used to pick the file. */
  isCookieDependent: boolean;
};

/**
 * Picks the file of a key: an asset with localized files serves the one of the
 * `locale` search param or else of the locale cookie, and its default file
 * without a match. An explicit search param never falls back to the cookie, so
 * its response can be cached publicly.
 */
const resolveServedFile = async (
  key: string,
  request: ContractRequest<S3Routes['getS3Object']>
): Promise<ServedFile> => {
  const defaultFile: ServedFile = { key, isCookieDependent: false };

  if (!key.startsWith(ASSET_S3_KEY_PREFIX)) return defaultFile;

  const localizedFiles = await findLocalizedFilesByS3Key(key);

  if (localizedFiles.length === 0) return defaultFile;

  const [searchParamLocale] = [request.query.locale ?? []].flat();
  const requestedLocale = searchParamLocale ?? request.cookies[COOKIE_NAME];
  const localizedFile = requestedLocale
    ? selectLocalizedFile(localizedFiles, requestedLocale)
    : undefined;

  return {
    key: localizedFile?.s3Key ?? key,
    isCookieDependent: searchParamLocale === undefined,
  };
};

/** Adds `Cookie` to the `Vary` header, which the CORS plugin already sets. */
const addCookieToVary = (reply: FastifyReply): void => {
  const currentVary = [reply.getHeader('Vary') ?? []].flat();

  reply.header('Vary', [...currentVary, 'Cookie'].join(', '));
};

/**
 * Streams an uploaded file from the object storage, so images are served
 * from the API origin whatever the storage (S3, R2, MinIO).
 */
export const getS3Object = async (
  request: ContractRequest<S3Routes['getS3Object']>,
  reply: FastifyReply
): Promise<void> => {
  const key = request.params['*'];

  if (!isPublicS3Key(key)) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'S3_OBJECT_NOT_FOUND'
    );
  }

  try {
    const servedFile = await resolveServedFile(key, request);
    const s3Object = await readS3Object(servedFile.key, {
      ifNoneMatch: request.headers['if-none-match'],
      ifModifiedSince: parseHttpDate(request.headers['if-modified-since']),
    });

    if (s3Object.status === 'not-found') {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'S3_OBJECT_NOT_FOUND'
      );
    }

    reply.header(
      'Cache-Control',
      servedFile.isCookieDependent
        ? COOKIE_DEPENDENT_CACHE_CONTROL
        : S3_CACHE_CONTROL
    );

    if (servedFile.isCookieDependent) addCookieToVary(reply);

    if (s3Object.status === 'not-modified') {
      return reply.code(304).send();
    }

    reply
      .header('Content-Type', s3Object.contentType)
      .header('Content-Security-Policy', S3_CONTENT_SECURITY_POLICY);

    if (s3Object.contentLength !== undefined) {
      reply.header('Content-Length', s3Object.contentLength);
    }
    if (s3Object.eTag) {
      reply.header('ETag', s3Object.eTag);
    }
    if (s3Object.lastModified) {
      reply.header('Last-Modified', s3Object.lastModified.toUTCString());
    }

    // HEAD answers the headers only: release the storage connection
    if (request.method === 'HEAD') {
      s3Object.body.destroy();
      return reply.send();
    }

    return reply.send(s3Object.body);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
