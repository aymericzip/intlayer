import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { NoSuchKey } from '@aws-sdk/client-s3';

const send = vi.fn();
const isS3Configured = vi.fn(() => true);
const isRedisReady = vi.fn(() => true);

vi.mock('@utils/s3/s3Client', () => ({
  getS3Client: () => ({ send }),
  isS3Configured,
}));
vi.mock('@utils/redis/connectRedis', () => ({ isRedisReady }));

const loadService = async () => {
  vi.resetModules();

  return import('./instance.service');
};

beforeEach(() => {
  send.mockReset();
  vi.stubEnv('REDIS_URL', 'redis://localhost:6379');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getRedisState', () => {
  it('tells a missing variable from a lost connection', async () => {
    const { getRedisState } = await loadService();

    expect(getRedisState()).toBe('connected');

    isRedisReady.mockReturnValueOnce(false);
    expect(getRedisState()).toBe('unreachable');

    vi.stubEnv('REDIS_URL', '');
    expect(getRedisState()).toBe('not-configured');
  });
});

describe('getS3State', () => {
  it('sends nothing without a configuration', async () => {
    isS3Configured.mockReturnValueOnce(false);
    const { getS3State } = await loadService();

    await expect(getS3State()).resolves.toBe('not-configured');
    expect(send).not.toHaveBeenCalled();
  });

  it('is connected when the storage answers, checked once', async () => {
    send.mockRejectedValue(new NoSuchKey({ message: '', $metadata: {} }));
    const { getS3State } = await loadService();

    await expect(getS3State()).resolves.toBe('connected');
    await expect(getS3State()).resolves.toBe('connected');
    expect(send).toHaveBeenCalledOnce();
  });

  it('is unreachable when the client cannot use the storage', async () => {
    const { getS3State } = await loadService();
    // Imported after the module reset: the service must get the same class
    const { GenericError } = await import('@utils/errors');
    send.mockRejectedValue(new GenericError('STORAGE_UNAVAILABLE'));

    await expect(getS3State()).resolves.toBe('unreachable');
  });
});
