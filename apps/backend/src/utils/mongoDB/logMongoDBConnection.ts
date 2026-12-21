import { logger } from '@logger';
import type { mongo } from 'mongoose';

/** What the server reports about itself, from `hello` and `buildInfo`. */
export type MongoDBServerDetails = {
  version?: string;
  replicaSetName?: string;
  /** This member's address in the replica set configuration. */
  memberHost?: string;
  isMongos: boolean;
};

/** Database the driver falls back to when the connection string names none. */
const DEFAULT_DATABASE_NAME = 'test';

const describeUser = (options: Readonly<mongo.MongoOptions>): string => {
  const { credentials } = options;

  if (!credentials?.username) return 'none';

  return `${credentials.username} (authSource ${credentials.source})`;
};

const describeTls = (options: Readonly<mongo.MongoOptions>): string => {
  if (!options.tls) return 'off';

  if (options.tlsInsecure || options.tlsAllowInvalidCertificates) {
    return 'on, certificate not verified';
  }

  return options.tlsCAFile ? `on, CA ${options.tlsCAFile}` : 'on';
};

const describeServer = (server: MongoDBServerDetails): string => {
  const version = server.version ?? 'unknown version';

  if (server.isMongos) return `${version}, sharded cluster (mongos)`;

  if (server.replicaSetName) {
    const member = server.memberHost ? `, member ${server.memberHost}` : '';

    return `${version}, replica set ${server.replicaSetName}${member}`;
  }

  return `${version}, standalone (no transactions)`;
};

/**
 * Formats the live connection on one line: database, host and port, user,
 * TLS and server. Never includes a password.
 *
 * @param options - Parsed options of the connected `MongoClient`.
 * @param server - What the server reports, when it could be read.
 */
export const formatMongoDBConnection = (
  options: Readonly<mongo.MongoOptions>,
  server?: MongoDBServerDetails
): string => {
  const hosts = options.hosts.map((host) => host.toString()).join(', ');
  const parts = [
    `database ${options.dbName}`,
    // SRV hosts are known only once resolved
    ...(hosts ? [`host ${hosts}`] : []),
    ...(options.srvHost ? [`SRV ${options.srvHost}`] : []),
    `user ${describeUser(options)}`,
    `TLS ${describeTls(options)}`,
    `server ${server ? describeServer(server) : 'unknown'}`,
  ];

  return `MongoDB connected: ${parts.join(' | ')}`;
};

/** Asks the server for its version and topology; `undefined` if refused. */
const readServerDetails = async (
  client: mongo.MongoClient
): Promise<MongoDBServerDetails | undefined> => {
  try {
    const admin = client.db().admin();
    const [hello, buildInfo] = await Promise.all([
      admin.command({ hello: 1 }),
      admin.command({ buildInfo: 1 }),
    ]);

    return {
      version:
        typeof buildInfo.version === 'string' ? buildInfo.version : undefined,
      replicaSetName:
        typeof hello.setName === 'string' ? hello.setName : undefined,
      memberHost: typeof hello.me === 'string' ? hello.me : undefined,
      isMongos: hello.msg === 'isdbgrid',
    };
  } catch {
    return undefined;
  }
};

/**
 * Logs which database, host and port the client is connected to, and warns
 * when no database was named, so data would land in MongoDB's `test`.
 */
export const logMongoDBConnection = async (
  client: mongo.MongoClient
): Promise<void> => {
  const server = await readServerDetails(client);

  logger.info(formatMongoDBConnection(client.options, server));

  if (client.options.dbName === DEFAULT_DATABASE_NAME) {
    logger.warn(
      `MongoDB: using the default "${DEFAULT_DATABASE_NAME}" database. Put the database in the MONGODB_URI path (e.g. …:27017/intlayer).`
    );
  }
};
