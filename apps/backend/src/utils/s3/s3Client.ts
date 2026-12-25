import { S3Client, S3ServiceException } from '@aws-sdk/client-s3';
import { logger } from '@logger';
import { GenericError } from '@utils/errors';

const REQUIRED_S3_VARIABLES = [
  'S3_ENDPOINT',
  'S3_PUBLIC_URL',
  'S3_ACCESS_KEY_ID',
  'S3_SECRET_ACCESS_KEY',
  'S3_BUCKET_NAME',
] as const;

/** Time allowed to open a connection, so a wrong endpoint fails quickly. */
const S3_CONNECTION_TIMEOUT_MS = 5_000;

/** Answers of a storage whose bucket or credentials are wrong. */
const MISCONFIGURATION_ERROR_NAMES: readonly string[] = [
  'InvalidAccessKeyId',
  'NoSuchBucket',
  'SignatureDoesNotMatch',
];

/** Names of the S3 environment variables left empty. */
export const getMissingS3Variables = (): string[] =>
  REQUIRED_S3_VARIABLES.filter((name) => !process.env[name]);

export const isS3Configured = (): boolean =>
  getMissingS3Variables().length === 0;

/**
 * Whether an error means that the storage cannot be used at all: no answer, or
 * a wrong bucket or credentials. A missing object is not one of them.
 */
export const isS3UnavailableError = (error: unknown): boolean =>
  !(error instanceof S3ServiceException) ||
  error.$metadata?.httpStatusCode === undefined ||
  MISCONFIGURATION_ERROR_NAMES.includes(error.name);

let cachedClient: S3Client | null = null;

/**
 * Client of the object storage. Its requests throw `STORAGE_UNAVAILABLE` when
 * the storage cannot be used.
 *
 * @throws GenericError `STORAGE_UNAVAILABLE` when S3 is not configured.
 */
export const getS3Client = (): S3Client => {
  if (!isS3Configured()) throw new GenericError('STORAGE_UNAVAILABLE');

  if (!cachedClient) {
    cachedClient = new S3Client({
      region: 'auto',
      endpoint: process.env.S3_ENDPOINT,
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
      requestHandler: { connectionTimeout: S3_CONNECTION_TIMEOUT_MS },
    });

    // First step: wraps the retries, so only the final failure gets here
    cachedClient.middlewareStack.add(
      (next) => async (args) => {
        try {
          return await next(args);
        } catch (error) {
          if (!isS3UnavailableError(error)) throw error;

          logger.error(`S3 storage unavailable - ${error}`);
          throw new GenericError('STORAGE_UNAVAILABLE');
        }
      },
      { step: 'initialize', name: 'storageUnavailable', priority: 'high' }
    );
  }

  return cachedClient;
};
