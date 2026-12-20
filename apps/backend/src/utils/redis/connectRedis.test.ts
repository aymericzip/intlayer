import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

const connectMock = vi.fn();
const disconnectMock = vi.fn();

vi.mock('ioredis', () => ({
  default: class {
    connect = connectMock;
    disconnect = disconnectMock;
    on = vi.fn();
  },
}));

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

describe('connectRedis', () => {
  beforeEach(() => {
    vi.resetModules();
    connectMock.mockReset();
    disconnectMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('resolves null without REDIS_URL', async () => {
    vi.stubEnv('REDIS_URL', '');
    const { connectRedis, isRedisEnabled } = await import('./connectRedis');

    await expect(connectRedis()).resolves.toBeNull();
    expect(isRedisEnabled()).toBe(false);
  });

  it('starts without Redis when the server is unreachable', async () => {
    vi.stubEnv('REDIS_URL', 'redis://unreachable:6379');
    connectMock.mockRejectedValue(new Error('connect ETIMEDOUT'));
    const { connectRedis, isRedisEnabled } = await import('./connectRedis');

    await expect(connectRedis()).resolves.toBeNull();
    expect(disconnectMock).toHaveBeenCalledOnce();
    expect(isRedisEnabled()).toBe(false);
  });

  it('reports Redis as enabled once connected', async () => {
    vi.stubEnv('REDIS_URL', 'redis://localhost:6379');
    connectMock.mockResolvedValue(undefined);
    const { connectRedis, isRedisEnabled } = await import('./connectRedis');

    await expect(connectRedis()).resolves.not.toBeNull();
    expect(isRedisEnabled()).toBe(true);
  });
});
