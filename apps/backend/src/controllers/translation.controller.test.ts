import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply, FastifyRequest } from 'fastify';

const { job, getJob, addTranslationJob, redis, access } = vi.hoisted(() => ({
  job: {
    data: { projectId: 'project-1' },
    getState: vi.fn(),
    remove: vi.fn(),
    retry: vi.fn(),
  },
  getJob: vi.fn(),
  addTranslationJob: vi.fn(),
  redis: { set: vi.fn(), del: vi.fn() },
  access: { isAllowed: true },
}));

vi.mock('@logger', () => ({
  logger: { info: () => {}, warn: () => {}, error: () => {} },
}));
vi.mock('@services/dictionary.service', () => ({}));
vi.mock('@services/translationQueue.service', () => ({
  addTranslationJob,
  getTranslationQueue: () => ({ getJob }),
  isTranslationJobPaused: vi.fn(),
  translationCancelKey: (jobId: string) => `cancel:${jobId}`,
  translationPauseKey: (jobId: string) => `pause:${jobId}`,
}));
vi.mock('@utils/AI/aiCreditMetering', () => ({
  prepareAICreditMeter: vi.fn(),
}));
vi.mock('@utils/AI/getProjectAIOptions', () => ({
  getProjectAIOptions: vi.fn(),
}));
vi.mock('@utils/environmentAccess', () => ({
  requireDictionaryEnvironmentFilter: vi.fn(),
}));
vi.mock('@utils/permissions', () => ({
  hasPermission: () => () => access.isAllowed,
}));
vi.mock('@utils/redis/connectRedis', () => ({ getRedisClient: () => redis }));

const controller = await import('./translation.controller');

const handlers = {
  pause: controller.pauseTranslationJob,
  resume: controller.resumeTranslationJob,
  stop: controller.stopTranslationJob,
  retry: controller.retryTranslationJob,
  restart: controller.restartTranslationJob,
};

/** Runs a handler from a project and returns the answered status and code. */
const control = async (
  action: keyof typeof handlers,
  projectId = 'project-1'
) => {
  const answer: { status: number; error?: { code?: string } } = { status: 200 };
  const reply = {
    code: (status: number) => {
      answer.status = status;
      return reply;
    },
    status: (status: number) => reply.code(status),
    send: (body: { error?: { code?: string } }) => {
      answer.error = body.error;
      return reply;
    },
  };

  await handlers[action](
    {
      params: { jobId: '1' },
      session: { user: { id: 'user' }, project: { id: projectId }, roles: [] },
    } as unknown as FastifyRequest<{ Params: { jobId: string } }>,
    reply as unknown as FastifyReply
  );

  return answer;
};

const actions = Object.keys(handlers) as (keyof typeof handlers)[];

const expectNoEffect = () => {
  for (const effect of [
    redis.set,
    redis.del,
    job.remove,
    job.retry,
    addTranslationJob,
  ]) {
    expect(effect).not.toHaveBeenCalled();
  }
};

beforeEach(() => {
  vi.clearAllMocks();
  access.isAllowed = true;
  getJob.mockResolvedValue(job);
  job.getState.mockResolvedValue('waiting');
  addTranslationJob.mockResolvedValue({ id: '2' });
});

describe('translation job control', () => {
  it('controls the jobs of the session project', async () => {
    for (const action of actions) {
      expect((await control(action)).status).toBe(200);
    }

    expect(redis.set).toHaveBeenCalledWith('pause:1', '1', 'EX', 86400);
    expect(redis.set).toHaveBeenCalledWith('cancel:1', '1', 'EX', 86400);
    expect(job.remove).toHaveBeenCalledOnce();
    expect(job.retry).toHaveBeenCalledOnce();
    expect(addTranslationJob).toHaveBeenCalledExactlyOnceWith(job.data);
  });

  it.each(actions)(
    '%s answers a job of another project as missing',
    async (action) => {
      const { status, error } = await control(action, 'project-2');

      expect(status).toBe(404);
      expect(error?.code).toBe('TRANSLATION_JOB_NOT_FOUND');
      expectNoEffect();
    }
  );

  it.each(actions)('%s requires the permission to write', async (action) => {
    access.isAllowed = false;

    expect((await control(action)).status).toBe(403);
    expectNoEffect();
  });
});
