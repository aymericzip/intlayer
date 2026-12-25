import { logger } from '@logger';
import Redis from 'ioredis';

let redisClientInstance: Redis | null = null;

/**
 * Whether Redis is available: `REDIS_URL` set and the startup connection
 * succeeded. Without it the backend runs normally, but Redis-backed features
 * (live translations, BullMQ queues, audit cache) fall back or are disabled.
 */
export const isRedisEnabled = (): boolean => redisClientInstance !== null;

/**
 * Whether Redis answers right now. Commands sent while the connection is lost
 * wait for it to come back: check this first when a request awaits them.
 */
export const isRedisReady = (): boolean =>
  redisClientInstance?.status === 'ready';

/** Time allowed for the startup connection before Redis is skipped. */
const REDIS_CONNECT_TIMEOUT_MS = 5_000;

/**
 * Connect to Redis. Resolves `null` when `REDIS_URL` is not set or Redis is
 * unreachable: the backend then starts without Redis instead of crashing.
 */
export const connectRedis = async (): Promise<Redis | null> => {
  if (redisClientInstance) {
    return redisClientInstance;
  }

  const redisUrl = process.env.REDIS_URL;

  if (!redisUrl) {
    logger.warn('REDIS_URL is not defined - live translations are disabled');
    return null;
  }

  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: null,
    lazyConnect: true, // We want to await connection
    connectTimeout: REDIS_CONNECT_TIMEOUT_MS,
  });

  client.on('error', (error) => {
    logger.error(`Redis connection error - ${error.message}`);
  });

  try {
    await client.connect();
  } catch (error) {
    // Stop ioredis' reconnect loop so an unreachable server is not retried forever
    client.disconnect();

    logger.error(
      `Redis unreachable (${(error as Error).message}) - starting without Redis: live translations are disabled`
    );
    return null;
  }

  logger.info('Redis connected');

  redisClientInstance = client;

  return redisClientInstance;
};

/**
 * Get the Redis client instance.
 * Must be called after connectRedis() has been executed.
 */
export const getRedisClient = (): Redis => {
  if (!redisClientInstance) {
    throw new Error('Redis not connected. Call connectRedis() first.');
  }
  return redisClientInstance;
};

let rateLimitRedisClientInstance: Redis | null = null;

/**
 * Redis connection for rate-limit counters, or `undefined` without Redis
 * (counters then stay in memory). Unlike the main client, commands fail at
 * once while Redis is unreachable instead of queueing, so a limiter with
 * `skipOnError` lets requests through rather than hanging them.
 */
export const getRateLimitRedisClient = (): Redis | undefined => {
  if (!redisClientInstance) return undefined;

  rateLimitRedisClientInstance ??= redisClientInstance.duplicate({
    lazyConnect: false,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    connectTimeout: 500,
  });

  return rateLimitRedisClientInstance;
};
