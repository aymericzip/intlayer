import type {
  DatabaseEventAPI,
  DatabaseRoutes,
} from '@intlayer/backend-contract/database';
import { subscribeDatabaseEventFeed } from '@services/database/databaseEventFeed';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import {
  type DatabaseRequestContext,
  getDatabaseRequestContext,
  handleDatabaseRequest,
} from '@utils/database/databaseRequest';
import { beginServerSentEventStream } from '@utils/serverSentEvents';
import type { FastifyReply } from 'fastify';

/** Interval between two keep-alive comments (proxies close idle streams). */
const HEARTBEAT_INTERVAL_MS = 25_000;

/**
 * Streams the progress of the jobs and migrations of the session environment
 * (server-sent events). The CMS no longer polls each job.
 */
export const streamDatabaseEvents = async (
  request: ContractRequest<DatabaseRoutes['streamEvents']>,
  reply: FastifyReply
): Promise<void> => {
  let context: DatabaseRequestContext | undefined;

  // Errors before the stream opens answer with the usual envelope
  await handleDatabaseRequest(reply, async () => {
    const requestContext = getDatabaseRequestContext(request);

    requestContext.assertPermission('databaseRecord:read');
    // Set once allowed only: a refused request must not open the stream
    context = requestContext;
  });

  if (!context) return;

  beginServerSentEventStream(reply);

  const send = (event: DatabaseEventAPI): void => {
    if (!reply.raw.writableEnded && !reply.raw.destroyed) {
      reply.raw.write(`data: ${JSON.stringify(event)}\n\n`);
    }
  };
  const unsubscribe = subscribeDatabaseEventFeed(context.scope, send);
  const heartbeatTimer = setInterval(() => {
    if (!reply.raw.writableEnded) reply.raw.write(': ping\n\n');
  }, HEARTBEAT_INTERVAL_MS);

  request.raw.on('close', () => {
    unsubscribe();
    clearInterval(heartbeatTimer);
  });
};
