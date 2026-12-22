import { expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';
import { getScopeKey } from './scopeFilter';

const add = vi.hoisted(() => vi.fn(async () => undefined));

vi.mock('bullmq', () => ({
  Queue: class {
    add = add;
  },
  Worker: class {},
}));

vi.mock('@utils/redis/connectRedis', () => ({
  getRedisClient: () => ({}),
  isRedisEnabled: () => true,
}));

const { enqueueDatabaseWork } = await import('./databaseWorkQueue');

it('gives BullMQ a job id without colon, which it refuses', async () => {
  const projectId = new Types.ObjectId();

  await enqueueDatabaseWork(
    {
      kind: 'migrateTable',
      projectId: projectId.toHexString(),
      environmentId: null,
      table: 'post',
    },
    {
      dedupeKey: `migrateTable:${getScopeKey({ projectId, environmentId: null }, 'post')}`,
    }
  );

  expect(add).toHaveBeenCalledWith(
    'migrateTable',
    expect.anything(),
    expect.objectContaining({
      jobId: `migrateTable-${projectId.toHexString()}-production-post`,
    })
  );
});
