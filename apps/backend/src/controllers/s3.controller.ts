import type { S3Routes } from '@intlayer/backend-contract/s3';
import { getS3Object as readS3Object } from '@services/s3.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler } from '@utils/errors';
import { isPublicS3Key } from '@utils/s3/s3Url';
import type { FastifyReply } from 'fastify';

/**
 * Browsers and CDNs keep a file for an hour, then revalidate it with its
 * ETag. Keys overwritten on upload (avatars, pictures) change within the hour.
 */
const S3_CACHE_CONTROL = 'public, max-age=3600';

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
    const s3Object = await readS3Object(key, {
      ifNoneMatch: request.headers['if-none-match'],
      ifModifiedSince: parseHttpDate(request.headers['if-modified-since']),
    });

    if (s3Object.status === 'not-found') {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'S3_OBJECT_NOT_FOUND'
      );
    }

    reply.header('Cache-Control', S3_CACHE_CONTROL);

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
