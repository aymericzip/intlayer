import { mutateScore, type Score, toScorePercent } from '@intlayer/engine/scan';
import { logger } from '@logger';
import { AuditModel } from '@schemas/audit.schema';
import {
  getCachedAudit,
  setCachedAudit,
} from '@services/audit/auditCache.service';
import { saveAuditHostScan } from '@services/audit/scannedHost.service';
import { runSingleAudit } from '@services/audit/seoAudit.service';
import type { AuditEvent } from '@services/audit/types';
import { isPublicHttpUrl } from '@utils/isPublicUrl';
import {
  createDisconnectSignal,
  startHeartbeat,
} from '@utils/serverSentEvents';
import type { FastifyReply, FastifyRequest } from 'fastify';

const sendSSE = (res: FastifyReply, data: AuditEvent) => {
  res.raw.write(`data: ${JSON.stringify(data)}\n\n`);
};

/**
 * Adds the running score and progress to raw audit events, so a live audit
 * and a cached replay stream exactly the same payloads.
 */
const createScoreTracker = () => {
  let score: Score = { score: 0, totalScore: 0 };
  let currentProgress = 0;

  return {
    track: (event: AuditEvent): AuditEvent => {
      score = mutateScore(score, event);
      if (event.progress !== undefined) currentProgress = event.progress;
      return {
        ...event,
        progress: currentProgress,
        score: toScorePercent(score),
      };
    },
    getScorePercent: () => toScorePercent(score),
  };
};

/**
 * GET /api/scan?url=<targetUrl>[&refresh=true]
 * Streams audit results as Server-Sent Events.
 *
 * A URL audited less than an hour ago is replayed from cache, preceded by a
 * `{ cachedAt }` event. `refresh=true` forces a new audit and updates the cache.
 *
 * The audit stops, and nothing is stored, once the client disconnects.
 */
export const auditGetHandler = async (
  req: FastifyRequest,
  res: FastifyReply
) => {
  res.hijack();
  const disconnectSignal = createDisconnectSignal(res);

  const headers = res.getHeaders();
  for (const [key, value] of Object.entries(headers)) {
    if (value !== undefined) {
      res.raw.setHeader(key, value as string | number | readonly string[]);
    }
  }

  res.raw.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.raw.setHeader('Cache-Control', 'no-cache, no-transform');
  res.raw.setHeader('Connection', 'keep-alive');
  res.raw.setHeader('X-Accel-Buffering', 'no');

  if ((res.raw as any).flushHeaders) {
    (res.raw as any).flushHeaders();
  }

  res.raw.write(': connected\n\n');
  startHeartbeat(res);

  const {
    url: targetUrl,
    refresh,
    screenshot,
  } = req.query as {
    url?: string;
    refresh?: string;
    screenshot?: string;
  };
  const isScreenshotRequested = screenshot === 'true' || screenshot === '1';
  // A screenshot needs a fresh page load: the cache does not keep one
  const isRefreshRequested =
    isScreenshotRequested || refresh === 'true' || refresh === '1';
  const scoreTracker = createScoreTracker();

  // Screenshots load every image and font: signed-in users only
  if (isScreenshotRequested && !req.session?.user) {
    sendSSE(res, {
      status: 'error',
      globalError: 'Sign in to take a screenshot',
    });
    res.raw.end();
    return;
  }

  if (!targetUrl) {
    sendSSE(res, { status: 'error', globalError: 'Missing URL parameter' });
    res.raw.end();
    return;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    sendSSE(res, { status: 'error', globalError: 'Invalid URL format' });
    res.raw.end();
    return;
  }

  // Only allow http: and https: — block file://, data:, ftp://, etc.
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    sendSSE(res, {
      status: 'error',
      globalError: 'Only http and https URLs are allowed',
    });
    res.raw.end();
    return;
  }

  // Block private / loopback / link-local addresses (SSRF prevention)
  if (!(await isPublicHttpUrl(parsedUrl.href))) {
    sendSSE(res, {
      status: 'error',
      globalError: 'URL resolves to a private or reserved address',
    });
    res.raw.end();
    return;
  }

  if (!isRefreshRequested) {
    const cachedAudit = await getCachedAudit(parsedUrl.href);
    if (cachedAudit) {
      sendSSE(res, { cachedAt: cachedAudit.cachedAt });
      for (const event of cachedAudit.events) {
        sendSSE(res, scoreTracker.track(event));
      }
      res.raw.end();
      return;
    }
  }

  try {
    const { events } = await runSingleAudit(
      targetUrl,
      (event) => {
        const trackedEvent = scoreTracker.track(event);
        if (!disconnectSignal.aborted) sendSSE(res, trackedEvent);
      },
      {
        signal: disconnectSignal,
        onScreenshot: isScreenshotRequested
          ? (screenshotBuffer) => {
              if (!disconnectSignal.aborted) {
                sendSSE(res, {
                  screenshot: screenshotBuffer.toString('base64'),
                });
              }
            }
          : undefined,
      }
    );

    await setCachedAudit(parsedUrl.href, events);
    await saveAuditHostScan(
      parsedUrl.href,
      events,
      scoreTracker.getScorePercent(),
      'scan'
    );

    try {
      const domain = parsedUrl.hostname;
      const finalScore = scoreTracker.getScorePercent();

      const audit = new AuditModel({ domain, score: finalScore });
      await audit.save();
      logger.info(
        `Audit saved for domain: ${domain} with score: ${finalScore}`
      );
    } catch (dbError) {
      logger.error('Failed to save audit to database:', dbError);
    }

    res.raw.end();
  } catch (error) {
    if (disconnectSignal.aborted) {
      logger.info(`Audit of ${parsedUrl.href} stopped: client disconnected`);
      return;
    }

    logger.error('Audit GET error:', error);
    sendSSE(res, {
      globalError:
        error instanceof Error ? error.message : 'Internal server error',
    });
    res.raw.end();
  }
};
