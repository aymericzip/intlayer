import { Readable } from 'node:stream';
import type { ReadableStream as NodeReadableStream } from 'node:stream/web';
import {
  GetObjectCommand,
  NoSuchKey,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { getS3Client } from '@utils/s3/s3Client';

/** Conditional request headers forwarded to the object storage. */
export type S3ReadConditions = {
  ifNoneMatch?: string;
  ifModifiedSince?: Date;
};

export type S3Object = {
  status: 'found';
  body: Readable;
  contentType: string;
  contentLength?: number;
  eTag?: string;
  lastModified?: Date;
};

export type S3ObjectResult =
  | S3Object
  | { status: 'not-modified' }
  | { status: 'not-found' };

const getHttpStatusCode = (error: unknown): number | undefined =>
  error instanceof S3ServiceException
    ? error.$metadata.httpStatusCode
    : undefined;

/**
 * Reads an object of the public bucket. The conditions are evaluated by the
 * object storage, so a cached copy costs no transfer.
 */
export const getS3Object = async (
  key: string,
  { ifNoneMatch, ifModifiedSince }: S3ReadConditions = {}
): Promise<S3ObjectResult> => {
  try {
    const response = await getS3Client().send(
      new GetObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
        IfNoneMatch: ifNoneMatch,
        IfModifiedSince: ifModifiedSince,
      })
    );

    if (!response.Body) return { status: 'not-found' };

    // A Node stream under Node and Bun; a web stream in other runtimes
    const body =
      response.Body instanceof Readable
        ? response.Body
        : Readable.fromWeb(
            response.Body.transformToWebStream() as NodeReadableStream
          );

    return {
      status: 'found',
      body,
      contentType: response.ContentType ?? 'application/octet-stream',
      contentLength: response.ContentLength,
      eTag: response.ETag,
      lastModified: response.LastModified,
    };
  } catch (error) {
    const httpStatusCode = getHttpStatusCode(error);

    if (httpStatusCode === 304) return { status: 'not-modified' };
    if (error instanceof NoSuchKey || httpStatusCode === 404) {
      return { status: 'not-found' };
    }

    throw error;
  }
};
