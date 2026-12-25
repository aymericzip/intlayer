import { GetObjectCommand } from '@aws-sdk/client-s3';
import type {
  InstanceServices,
  ServiceState,
} from '@intlayer/backend-contract/instance';
import { GenericError } from '@utils/errors';
import { isRedisReady } from '@utils/redis/connectRedis';
import { getS3Client, isS3Configured } from '@utils/s3/s3Client';

/** Key that is never written: only the kind of failure matters. */
const S3_PROBE_KEY = 'intlayer-connection-check';

const S3_PROBE_TIMEOUT_MS = 5_000;

/** How long a check is reused, so page loads do not reach the storage. */
const S3_STATE_TTL_MS = 30_000;

let cachedS3State: { state: Promise<ServiceState>; expiresAt: number } | null =
  null;

/**
 * Reads a missing object. A 404 or a 403 answer proves that the storage is
 * there: a key limited to objects may not know whether one exists.
 */
const probeS3 = async (): Promise<ServiceState> => {
  try {
    await getS3Client().send(
      new GetObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: S3_PROBE_KEY,
      }),
      { abortSignal: AbortSignal.timeout(S3_PROBE_TIMEOUT_MS) }
    );

    return 'connected';
  } catch (error) {
    // The client turns every connection problem into a `GenericError`
    return error instanceof GenericError ? 'unreachable' : 'connected';
  }
};

/** Connection state of the object storage, checked again every 30 seconds. */
export const getS3State = async (): Promise<ServiceState> => {
  if (!isS3Configured()) return 'not-configured';

  if (!cachedS3State || cachedS3State.expiresAt < Date.now()) {
    cachedS3State = {
      state: probeS3(),
      expiresAt: Date.now() + S3_STATE_TTL_MS,
    };
  }

  return cachedS3State.state;
};

/**
 * Connection state of Redis. Unreachable at startup, it stays unused until the
 * backend restarts.
 */
export const getRedisState = (): ServiceState => {
  if (!process.env.REDIS_URL) return 'not-configured';

  return isRedisReady() ? 'connected' : 'unreachable';
};

/** State of the services the backend can run without. */
export const getInstanceServices = async (): Promise<InstanceServices> => ({
  redis: getRedisState(),
  s3: await getS3State(),
});
