import { v10ToV9Content } from '@intlayer/core/messageFormat';
import { logger } from '@logger';
import {
  type ContentSyntax,
  getClientContentSyntax,
} from '@utils/contentSyntax/clientContentSyntax';
import { isEnvironmentAllowed } from '@utils/environmentAccess';
import { ErrorHandler } from '@utils/errors';
import { HttpStatusCodes } from '@utils/httpStatusCodes';
import { hasPermission, isProductionEnvironment } from '@utils/permissions';
import { getPlanDetails } from '@utils/plan';
import { beginServerSentEventStream } from '@utils/serverSentEvents';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { DictionaryAPI } from '@/types/dictionary.types';
import type { FlagAPI } from '@/types/flag.types';

export type Object = 'DICTIONARY' | 'FLAG' | 'LIVE_CHECK' | 'DATABASE';
export type Status = 'ADDED' | 'UPDATED' | 'DELETED' | 'CREATED';

export type MessageEventData = {
  object: Object;
  status: Status;
  data: any;
};

type EventListenerClient = {
  projectId: string;
  /** Environments the session reads, `null` for production. */
  environmentIds: (string | null)[];
  /** Whether the session may receive dictionaries (`dictionary:read`). */
  canReadDictionaries: boolean;
  /** Whether the session may receive flag values (`flag:read`). */
  canReadFlags: boolean;
  /** Whether the session may know which tables change (`databaseRecord:read`). */
  canReadDatabase: boolean;
  /** Content syntax the client reads (v9 clients get `nodeType` nodes). */
  contentSyntax: ContentSyntax;
  /** Whether it counts in the live servers of the plan. */
  isLiveServer: boolean;
  stream: FastifyReply['raw'];
};

/** Connections accepted by one backend process, all projects included. */
const MAX_SSE_CONNECTIONS = 1000;

/** Connections of one project: it never takes the place of the others. */
export const MAX_SSE_CONNECTIONS_PER_PROJECT = 50;

/** Header the code editors send: they are not `intlayer live` servers. */
const CLIENT_HEADER = 'x-intlayer-client';

/** Interval between two keep-alive comments (proxies close idle streams). */
const HEARTBEAT_INTERVAL_MS = 25_000;

const clients = new Set<EventListenerClient>();

const sendMessage = (
  client: EventListenerClient,
  data: MessageEventData[]
): void => {
  if (data.length === 0) return;
  if (client.stream.writableEnded || client.stream.destroyed) return;

  client.stream.write(`data: ${JSON.stringify(data)}\n\n`);
};

export type SendDictionaryUpdateArg = {
  dictionary: DictionaryAPI;
  status: 'ADDED' | 'UPDATED' | 'DELETED' | 'CREATED';
};

/**
 * The dictionary as a v9 client reads it (`nodeType` content).
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Removed once the backend stops
 * serving these clients.
 */
const toV9Dictionary = (dictionary: DictionaryAPI): DictionaryAPI =>
  dictionary.content
    ? { ...dictionary, content: v10ToV9Content(dictionary.content) }
    : dictionary;

/**
 * Pushes dictionary changes to the listeners of the same project **and**
 * environment, as `getDictionaries` filters them. Each listener only receives
 * the dictionaries of its own project, in its content syntax.
 */
export const sendDictionaryUpdate = (args: SendDictionaryUpdateArg[]) => {
  process.nextTick(() => {
    // Each dictionary is converted once for every v9 listener
    const v9Dictionaries = new Map<DictionaryAPI, DictionaryAPI>();
    const getClientDictionary = (
      dictionary: DictionaryAPI,
      contentSyntax: ContentSyntax
    ): DictionaryAPI => {
      if (contentSyntax !== 'v9') return dictionary;

      const converted =
        v9Dictionaries.get(dictionary) ?? toV9Dictionary(dictionary);
      v9Dictionaries.set(dictionary, converted);

      return converted;
    };

    for (const client of clients) {
      if (!client.canReadDictionaries) continue;

      const data = args
        .filter(
          ({ dictionary }) =>
            dictionary.projectIds?.map(String).includes(client.projectId) &&
            client.environmentIds.includes(
              dictionary.environmentId ? String(dictionary.environmentId) : null
            )
        )
        .map(({ dictionary, status }): MessageEventData => ({
          object: 'DICTIONARY',
          status,
          data: getClientDictionary(dictionary, client.contentSyntax),
        }));

      sendMessage(client, data);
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
  process.nextTick(() => {
    for (const client of clients) {
      if (!client.canReadFlags) continue;

      for (const flag of flags) {
        if (
          client.projectId === String(flag.projectId) &&
          client.environmentIds.includes(flag.environmentId ?? null)
        ) {
          sendMessage(client, [{ object: 'FLAG', status, data: flag }]);
        }
      }
    }
  });
};

/** Delay grouping the writes that follow a first one (an import). */
const DATABASE_UPDATE_DELAY_MS = 20;

/** Tables changed since the last message, by project and environment. */
const pendingDatabaseUpdates = new Map<string, Set<string>>();

export type SendDatabaseUpdateArg = {
  projectId: string;
  /** `null` for production. */
  environmentId: string | null;
  tables: Iterable<string>;
};

/**
 * Tells the `intlayer live` servers of a project environment which tables
 * changed, so that they drop the reads they cached. No record is sent.
 *
 * The first change leaves at once, before the writer gets its answer: a page
 * that reads again after its own write finds it. The next ones are grouped.
 */
export const sendDatabaseUpdate = ({
  projectId,
  environmentId,
  tables,
}: SendDatabaseUpdateArg): void => {
  const scopeKey = `${projectId}:${environmentId ?? ''}`;
  const pendingTables = pendingDatabaseUpdates.get(scopeKey);

  if (pendingTables) {
    for (const table of tables) pendingTables.add(table);
    return;
  }

  const changedTables = [...new Set(tables)];

  if (changedTables.length === 0) return;

  for (const client of clients) {
    if (
      client.canReadDatabase &&
      // v9 clients log an error for each message they do not know
      client.contentSyntax !== 'v9' &&
      client.projectId === projectId &&
      client.environmentIds.includes(environmentId)
    ) {
      sendMessage(client, [
        {
          object: 'DATABASE',
          status: 'UPDATED',
          data: { tables: changedTables },
        },
      ]);
    }
  }

  const nextTables = new Set<string>();
  pendingDatabaseUpdates.set(scopeKey, nextTables);

  setTimeout(() => {
    pendingDatabaseUpdates.delete(scopeKey);
    sendDatabaseUpdate({ projectId, environmentId, tables: nextTables });
  }, DATABASE_UPDATE_DELAY_MS);
};

/**
 * Sends a check id to the `intlayer live` servers of a project environment.
 *
 * @returns How many are connected to this process.
 */
export const sendLiveCheck = ({
  projectId,
  environmentId,
  checkId,
}: {
  projectId: string;
  environmentId: string | null;
  checkId: string;
}): number => {
  const liveServers = [...clients].filter(
    (client) =>
      client.projectId === projectId &&
      client.environmentIds.includes(environmentId)
  );

  for (const client of liveServers) {
    // v9 clients log an error for each message they do not know
    if (client.contentSyntax === 'v9') continue;

    sendMessage(client, [
      { object: 'LIVE_CHECK', status: 'CREATED', data: { id: checkId } },
    ]);
  }

  return liveServers.length;
};

/**
 * Streams the dictionary and feature flag changes of the session project
 * (server-sent events). Requires a session allowed to read one of them.
 */
export const listenChangeSSE = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const { session: requestSession } = request;

  if (!requestSession?.user) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'SESSION_NOT_DEFINED',
      undefined,
      HttpStatusCodes.UNAUTHORIZED_401
    );
  }

  const { project, session, environment, roles, organization } = requestSession;

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  const canReadDictionaries = Boolean(
    hasPermission(
      roles ?? [],
      'dictionary:read'
    )({ ...requestSession, targetDictionaries: [] })
  );
  const canReadFlags = Boolean(
    hasPermission(roles ?? [], 'flag:read')(requestSession)
  );

  const canReadDatabase = Boolean(
    hasPermission(roles ?? [], 'databaseRecord:read')(requestSession)
  );

  if (!canReadDictionaries && !canReadFlags && !canReadDatabase) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const activeEnvironmentId =
    !session?.activeEnvironmentId || isProductionEnvironment(environment)
      ? null
      : String(session.activeEnvironmentId);
  const isActiveEnvironmentAllowed = isEnvironmentAllowed(
    requestSession,
    activeEnvironmentId
  );

  // An access key selects no environment: a limited one listens to its own
  if (!isActiveEnvironmentAllowed && !requestSession.accessKeyId) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'ENVIRONMENT_NOT_ALLOWED'
    );
  }

  const projectId = String(project.id);
  const projectClients = [...clients].filter(
    (client) => client.projectId === projectId
  );

  if (
    clients.size >= MAX_SSE_CONNECTIONS ||
    projectClients.length >= MAX_SSE_CONNECTIONS_PER_PROJECT
  ) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'TOO_MANY_CONNECTIONS',
      undefined,
      HttpStatusCodes.TOO_MANY_REQUESTS_429
    );
  }

  const isLiveServer =
    Boolean(requestSession.accessKeyId) &&
    request.headers[CLIENT_HEADER] !== 'editor';
  const { numberOfLiveServers = Number.POSITIVE_INFINITY } = getPlanDetails(
    organization?.plan
  );

  // 429: a server started while the previous one stops connects a bit later
  if (
    isLiveServer &&
    projectClients.filter((client) => client.isLiveServer).length >=
      numberOfLiveServers
  ) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PLAN_LIVE_SERVER_LIMIT_REACHED',
      { limit: numberOfLiveServers }
    );
  }

  beginServerSentEventStream(reply);

  const client: EventListenerClient = {
    projectId,
    environmentIds: isActiveEnvironmentAllowed
      ? [activeEnvironmentId]
      : (requestSession.allowedEnvironmentIds ?? []),
    canReadDictionaries,
    canReadFlags,
    canReadDatabase,
    contentSyntax: getClientContentSyntax(request.headers),
    isLiveServer,
    stream: reply.raw,
  };
  clients.add(client);

  const heartbeatTimer = setInterval(() => {
    if (!reply.raw.writableEnded) reply.raw.write(': ping\n\n');
  }, HEARTBEAT_INTERVAL_MS);

  logger.info(`New client connected to SSE. Total clients: ${clients.size}`);

  request.raw.on('close', () => {
    clearInterval(heartbeatTimer);
    clients.delete(client);
  });
};
