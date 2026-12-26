import { DEFAULT_LOCALE } from '@intlayer/config/defaultValues';
import { getMissingLocalesContentFromDictionary } from '@intlayer/core/plugins';
import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import * as dictionaryService from '@services/dictionary.service';
import {
  addTranslationJob,
  type DictionaryTranslationTarget,
  getTranslationQueue,
  isTranslationJobPaused,
  translationCancelKey,
  translationPauseKey,
} from '@services/translationQueue.service';
import { prepareAICreditMeter } from '@utils/AI/aiCreditMetering';
import { getProjectAIOptions } from '@utils/AI/getProjectAIOptions';
import { requireDictionaryEnvironmentFilter } from '@utils/environmentAccess';
import { type AppError, ErrorHandler, GenericError } from '@utils/errors';
import {
  getLastContent,
  mergeLocaleDictionaries,
} from '@utils/localeDictionaries';
import { getRedisClient } from '@utils/redis/connectRedis';
import { formatResponse, type ResponseData } from '@utils/responseData';
import { assertPermission, requireSession } from '@utils/sessionGuards';
import type { Job } from 'bullmq';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import type { Session } from '@/types/session.types';

export type TranslateDictionariesBody = {
  dictionaryIds: string[];
  targetLocales: Locale[];
  mode?: 'complete' | 'review';
};
export type TranslateDictionariesResult = ResponseData<{ jobId: string }>;

export const translateDictionaries = async (
  request: FastifyRequest<{ Body: TranslateDictionariesBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { project, user, organization } = request.session || {};
  const { dictionaryIds, targetLocales, mode = 'complete' } = request.body;

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }
  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  try {
    assertPermission(request.session, 'dictionary:write', {
      translatedLocales: targetLocales,
    });

    // Fail fast instead of queueing a job that would stop on its first chunk
    await prepareAICreditMeter({
      organization,
      project,
      user,
      accessKeyId: request.session?.accessKeyId,
      feature: 'translation',
      aiOptionSources: [await getProjectAIOptions(project)],
    });

    const validIds = dictionaryIds.filter((id) => Types.ObjectId.isValid(id));

    if (validIds.length === 0) {
      return reply.send(
        formatResponse({
          data: null,
          message: 'No valid dictionary IDs provided',
        })
      );
    }

    const dictionaries = await dictionaryService.findDictionaries(
      {
        _id: { $in: validIds.map((id) => new Types.ObjectId(id)) },
        // The ids come from the client: never another project's dictionaries
        projectIds: project.id,
        ...requireDictionaryEnvironmentFilter(request.session),
      },
      0,
      validIds.length,
      undefined,
      true
    );

    const dictionaryTargets: { dictionaryId: string; locales: Locale[] }[] = [];
    const defaultLocale = (project.configuration?.internationalization
      ?.defaultLocale ?? DEFAULT_LOCALE) as Locale;
    const translatedIds = new Set<string>();

    const projectLocales =
      project.configuration?.internationalization?.locales ?? [];

    for (const dictionary of dictionaries) {
      // One dictionary per locale: the source one is translated, once
      const localeDictionaries = dictionary.locale
        ? await dictionaryService.findLocaleDictionaries(dictionary)
        : undefined;
      const sourceDictionary = localeDictionaries
        ? localeDictionaries.find(({ locale }) => locale === defaultLocale)
        : dictionary;

      if (!sourceDictionary) continue;

      const dictionaryId = String(sourceDictionary._id);
      const content = localeDictionaries
        ? mergeLocaleDictionaries(localeDictionaries, defaultLocale)
        : getLastContent(sourceDictionary);

      if (!content || translatedIds.has(dictionaryId)) continue;

      translatedIds.add(dictionaryId);

      // In 'complete' mode skip locales that already have full translations.
      // In 'review' mode translate everything regardless.
      let localesToTranslate: Locale[];
      if (mode === 'review') {
        localesToTranslate = targetLocales;
      } else {
        const missingLocales = getMissingLocalesContentFromDictionary(
          { key: dictionary.key, content, schema: undefined },
          projectLocales
        );
        localesToTranslate = targetLocales.filter((locale) =>
          missingLocales.includes(locale)
        );
      }

      if (localesToTranslate.length > 0) {
        dictionaryTargets.push({
          dictionaryId,
          locales: localesToTranslate,
        });
      }
    }

    if (dictionaryTargets.length === 0) {
      return reply.send(
        formatResponse({
          data: null,
          message: 'All dictionaries are already translated',
        })
      );
    }

    const job = await addTranslationJob({
      dictionaryTargets,
      projectId: String(project.id),
      userId: String(user.id),
      accessKeyId: request.session?.accessKeyId,
      mode,
    });

    return reply.send(
      formatResponse<{ jobId: string }>({
        data: { jobId: job.id! },
        message: 'Translation started',
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Returns a job the session may control. Job ids are sequential: a job of
 * another project is answered as a missing one.
 *
 * @throws GenericError without the permission, or without the job.
 */
const getControllableJob = async (
  session: Session | null | undefined,
  jobId: string
): Promise<Job> => {
  const { project } = requireSession({ session }, 'user', 'project');
  const job = await getTranslationQueue().getJob(jobId);

  if (!job || String(job.data.projectId) !== String(project.id)) {
    throw new GenericError('TRANSLATION_JOB_NOT_FOUND');
  }

  const dictionaryTargets: DictionaryTranslationTarget[] =
    job.data.dictionaryTargets ?? [];

  assertPermission(session, 'dictionary:write', {
    translatedLocales: dictionaryTargets.flatMap(({ locales }) => locales),
  });

  return job;
};

export const pauseTranslationJob = async (
  request: FastifyRequest<{ Params: { jobId: string } }>,
  reply: FastifyReply
): Promise<void> => {
  const { jobId } = request.params;

  try {
    await getControllableJob(request.session, jobId);
    await getRedisClient().set(translationPauseKey(jobId), '1', 'EX', 86400);

    return reply.send(formatResponse({ data: { jobId }, message: 'Paused' }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export const resumeTranslationJob = async (
  request: FastifyRequest<{ Params: { jobId: string } }>,
  reply: FastifyReply
): Promise<void> => {
  const { jobId } = request.params;

  try {
    await getControllableJob(request.session, jobId);
    await getRedisClient().del(translationPauseKey(jobId));

    return reply.send(formatResponse({ data: { jobId }, message: 'Resumed' }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export const stopTranslationJob = async (
  request: FastifyRequest<{ Params: { jobId: string } }>,
  reply: FastifyReply
): Promise<void> => {
  const { jobId } = request.params;

  try {
    const job = await getControllableJob(request.session, jobId);
    const redis = getRedisClient();

    await redis.set(translationCancelKey(jobId), '1', 'EX', 86400);
    await redis.del(translationPauseKey(jobId));

    const state = await job.getState();

    if (state === 'waiting' || state === 'delayed') await job.remove();

    return reply.send(formatResponse({ data: { jobId }, message: 'Stopped' }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export const retryTranslationJob = async (
  request: FastifyRequest<{ Params: { jobId: string } }>,
  reply: FastifyReply
): Promise<void> => {
  const { jobId } = request.params;

  try {
    const job = await getControllableJob(request.session, jobId);
    const redis = getRedisClient();

    await redis.del(translationCancelKey(jobId));
    await redis.del(translationPauseKey(jobId));
    await job.retry();

    return reply.send(formatResponse({ data: { jobId }, message: 'Retrying' }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export const restartTranslationJob = async (
  request: FastifyRequest<{ Params: { jobId: string } }>,
  reply: FastifyReply
): Promise<void> => {
  const { jobId } = request.params;

  try {
    const job = await getControllableJob(request.session, jobId);
    const restartedJob = await addTranslationJob(job.data);

    return reply.send(
      formatResponse({
        data: { jobId: restartedJob.id! },
        message: 'Restarted',
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export const getTranslationStatus = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const { project, user } = request.session || {};

  if (!user) {
    // Through Fastify, not reply.raw: keeps the CORS headers on the error
    reply.code(401).send();
    return;
  }

  reply.hijack();

  const headers = reply.getHeaders();
  Object.entries(headers).forEach(([key, value]) => {
    if (value !== undefined) {
      reply.raw.setHeader(key, value);
    }
  });

  const sseHeaders = {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  };

  Object.entries(sseHeaders).forEach(([key, value]) => {
    reply.raw.setHeader(key, value);
  });
  reply.raw.flushHeaders?.();

  reply.raw.write(': connected\n\n');

  const send = (data: any) => {
    if (!reply.raw.writableEnded && !reply.raw.destroyed) {
      reply.raw.write(`data: ${JSON.stringify(data)}\n\n`);
    }
  };

  const projectId = project ? String(project.id) : null;
  const userId = String(user.id);

  const matchesSession = (job: any) =>
    projectId
      ? String(job.data.projectId) === projectId
      : String(job.data.userId) === userId;

  const sendJob = async (job: any) => {
    const state = await job.getState();
    const isPaused = await isTranslationJobPaused(job.id);
    send({
      jobId: job.id,
      state,
      isPaused,
      progress: job.progress,
      data: job.data,
    });
  };

  try {
    const translationQueue = getTranslationQueue();

    const getRelevantJobs = async () => {
      const jobs = await translationQueue.getJobs([
        'active',
        'waiting',
        'delayed',
        'completed',
        'failed',
      ]);
      return jobs.filter(matchesSession);
    };

    const jobs = await getRelevantJobs();
    for (const job of jobs) {
      await sendJob(job);
    }

    const interval = setInterval(async () => {
      try {
        const currentJobs = await translationQueue.getJobs([
          'active',
          'waiting',
          'delayed',
          'completed',
          'failed',
        ]);
        const relevantJobs = currentJobs.filter(matchesSession);
        for (const job of relevantJobs) {
          await sendJob(job);
        }
      } catch (error) {
        logger.error('Error polling translation status', error);
      }
    }, 2000);

    request.raw.on('close', () => {
      clearInterval(interval);
    });
  } catch (error) {
    logger.error('Error in translation status stream', error);
    if (!reply.raw.writableEnded && !reply.raw.destroyed) {
      reply.raw.write(
        `event: error\ndata: ${JSON.stringify({ message: 'Internal Server Error' })}\n\n`
      );
      reply.raw.end();
    }
  }
};
