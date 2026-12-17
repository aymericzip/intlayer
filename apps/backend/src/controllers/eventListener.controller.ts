import { logger } from '@logger';
import { ErrorHandler } from '@utils/errors';
import { hasPermission, isProductionEnvironment } from '@utils/permissions';
import { beginServerSentEventStream } from '@utils/serverSentEvents';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { DictionaryAPI } from '@/types/dictionary.types';
import type { FlagAPI } from '@/types/flag.types';

export type Object = 'DICTIONARY' | 'FLAG';
export type Status = 'ADDED' | 'UPDATED' | 'DELETED' | 'CREATED';

export type MessageEventData = {
  object: Object;
  status: Status;
  data: any;
};

let clients: Array<{
  id: number;
  projectId: string;
  /** Environment of the session, `null` for production. */
  environmentId: string | null;
  /** Whether the session may receive flag values (`flag:read`). */
  canReadFlags: boolean;
  res: { raw: FastifyReply['raw'] };
}> = [];
const MAX_SSE_CONNECTIONS = 10;

export type SendDictionaryUpdateArg = {
  dictionary: DictionaryAPI;
  status: 'ADDED' | 'UPDATED' | 'DELETED' | 'CREATED';
};

export const sendDictionaryUpdate = (args: SendDictionaryUpdateArg[]) => {
  const projectIds = args.flatMap((arg) => arg.dictionary.projectIds);

  const filteredClients = clients.filter((client) =>
    projectIds.map((id) => String(id)).includes(String(client.projectId))
  );

  const data: MessageEventData[] = args.map((arg) => ({
    object: 'DICTIONARY',
    status: arg.status,
    data: arg.dictionary,
  }));

  process.nextTick(() => {
    for (const client of filteredClients) {
      client.res.raw.write(`data: ${JSON.stringify(data)}\n\n`);
    }
  });
};

export type SendFlagUpdateArg = {
  flags: FlagAPI[];
  status: 'UPDATED' | 'DELETED';
};

/**
 * Pushes flag changes to the listeners of the same project **and**
 * environment: a flag value only exists in its environment.
 */
export const sendFlagUpdate = ({ flags, status }: SendFlagUpdateArg) => {
  for (const flag of flags) {
    const data: MessageEventData[] = [{ object: 'FLAG', status, data: flag }];
    const targetClients = clients.filter(
      (client) =>
        client.canReadFlags &&
        client.projectId === String(flag.projectId) &&
        client.environmentId === (flag.environmentId ?? null)
    );

    process.nextTick(() => {
      for (const client of targetClients) {
        client.res.raw.write(`data: ${JSON.stringify(data)}\n\n`);
      }
    });
  }
};

export type CheckDictionaryChangeSSEParams = { accessToken: string };

/**
 * SSE to check the email verification status
 */
export const listenChangeSSE = async (
  request: FastifyRequest<{ Params: CheckDictionaryChangeSSEParams }>,
  reply: FastifyReply
) => {
  const { project, session, environment } = request.session || {};
  const activeEnvironmentId = session?.activeEnvironmentId;

  if (clients.length >= MAX_SSE_CONNECTIONS) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'TOO_MANY_CONNECTIONS'
    );
  }

  beginServerSentEventStream(reply);

  const clientId = Date.now();

  // Add client to the list
  const newClient = {
    id: clientId,
    projectId: String(project?.id),
    environmentId:
      !activeEnvironmentId || isProductionEnvironment(environment)
        ? null
        : String(activeEnvironmentId),
    canReadFlags: request.session
      ? hasPermission(request.session.roles ?? [], 'flag:read')(request.session)
      : false,
    res: { raw: reply.raw },
  };
  clients.push(newClient);

  logger.info(
    `New client connected to SSE. Total clients: ${clients.length ?? 0}`
  );

  // Remove client on connection close
  request.raw.on('close', () => {
    clients = clients.filter((client) => client.id !== clientId);
  });
};
