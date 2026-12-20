/**
 * Full connection string override. Self-hosted images set it to reach their
 * bundled `mongod` or Compose service. Wins over the `DB_*` credentials.
 */
const MONGODB_URI_ENVIRONMENT_VARIABLE = 'MONGODB_URI';

/** Credentials and host the URI is assembled from when `MONGODB_URI` is unset. */
const CREDENTIAL_ENVIRONMENT_VARIABLES = [
  'DB_ID',
  'DB_MDP',
  'DB_CLUSTER',
] as const;

/**
 * Database of the current environment (e.g. `intlayer-dev`, `intlayer-prod`),
 * so several environments can share one cluster. Optional: when unset, the
 * database named in the URI is used, or MongoDB's default (`test`).
 */
const DATABASE_NAME_ENVIRONMENT_VARIABLE = 'DB_NAME';

/** Query string of the assembled URI (e.g. `directConnection=true&tls=true`). */
const OPTIONS_ENVIRONMENT_VARIABLE = 'DB_OPTIONS';

const DEFAULT_OPTIONS = 'retryWrites=true&w=majority';

/** A host ending with `:<port>`, as opposed to an SRV name. */
const HOST_WITH_PORT_PATTERN = /:\d+$/;

/** Matches `scheme://authority` then the optional `/database` and `?options`. */
const MONGODB_URI_PATTERN =
  /^(?<prefix>mongodb(?:\+srv)?:\/\/[^/?]+)(?:\/(?<database>[^?]*))?(?:\?(?<options>.*))?$/;

/**
 * The password of the user info. Greedy up to the last `@`, so an unencoded
 * `@` in the password is hidden too.
 */
const USER_INFO_PASSWORD_PATTERN =
  /^(?<prefix>mongodb(?:\+srv)?:\/\/[^:@/]*):.*@/;

/** An option whose name contains `password` (e.g. `tlsCertificateKeyFilePassword`). */
const PASSWORD_OPTION_PATTERN = /(?<key>[?&][^=&]*password[^=&]*=)[^&]*/gi;

/** Reads an environment variable, treating a blank value as unset. */
const readEnvironmentVariable = (name: string): string | undefined =>
  process.env[name]?.trim() || undefined;

/**
 * Puts `databaseName` in the URI path, so that every consumer of the client
 * (Mongoose models, better-auth's `client.db()`, the record store) reads the
 * same database.
 *
 * The driver checks credentials against the path database unless `authSource`
 * is given. When the original URI names no database, its users live in
 * `admin`, so `authSource=admin` is added to keep authentication unchanged.
 */
export const withDatabaseName = (uri: string, databaseName: string): string => {
  const match = MONGODB_URI_PATTERN.exec(uri);

  if (!match?.groups) {
    throw new Error(
      'The MongoDB connection string is not a valid mongodb:// or mongodb+srv:// URI'
    );
  }

  const { prefix, database: currentDatabase, options = '' } = match.groups;
  const searchParameters = new URLSearchParams(options);
  const hasCredentials = prefix?.includes('@');

  if (
    hasCredentials &&
    !currentDatabase &&
    !searchParameters.has('authSource')
  ) {
    searchParameters.set('authSource', 'admin');
  }

  const query = searchParameters.toString();

  return `${prefix}/${encodeURIComponent(databaseName)}${query ? `?${query}` : ''}`;
};

/**
 * Assembles the URI from `DB_ID` / `DB_MDP` / `DB_CLUSTER` / `DB_OPTIONS`.
 *
 * `DB_CLUSTER` decides the scheme: a host with a port (`10.0.0.1:27017`, or a
 * comma-separated list) gives `mongodb://`; a bare name (an Atlas cluster)
 * gives `mongodb+srv://`, whose spec forbids a port.
 */
const buildUriFromCredentials = (): string => {
  const missingVariables = CREDENTIAL_ENVIRONMENT_VARIABLES.filter(
    (name) => !readEnvironmentVariable(name)
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `MongoDB is not configured: set ${missingVariables.join(', ')} (or ${MONGODB_URI_ENVIRONMENT_VARIABLE})`
    );
  }

  const [user, password, cluster] = CREDENTIAL_ENVIRONMENT_VARIABLES.map(
    (name) => readEnvironmentVariable(name) as string
  );
  const hosts = cluster?.split(',');
  const scheme = hosts?.every((host) => HOST_WITH_PORT_PATTERN.test(host))
    ? 'mongodb'
    : 'mongodb+srv';
  const options =
    readEnvironmentVariable(OPTIONS_ENVIRONMENT_VARIABLE) ?? DEFAULT_OPTIONS;

  return `${scheme}://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${cluster}/?${options}`;
};

/**
 * Resolves the MongoDB connection string: `MONGODB_URI` when set, otherwise
 * the URI assembled from the `DB_*` credentials. The environment's database
 * (`DB_NAME`) is then placed in its path.
 *
 * Read on every call rather than cached at import time because `index.ts`
 * loads the `.env` files after the module graph is evaluated.
 */
export const getMongoDBUri = (): string => {
  const uri =
    readEnvironmentVariable(MONGODB_URI_ENVIRONMENT_VARIABLE) ??
    buildUriFromCredentials();
  const databaseName = readEnvironmentVariable(
    DATABASE_NAME_ENVIRONMENT_VARIABLE
  );

  return databaseName ? withDatabaseName(uri, databaseName) : uri;
};

/**
 * Names the environment variables {@link getMongoDBUri} reads, e.g.
 * `DB_ID/DB_MDP/DB_CLUSTER + DB_NAME`, to tell which configuration is live.
 */
export const getMongoDBUriSource = (): string => {
  const uriSource = readEnvironmentVariable(MONGODB_URI_ENVIRONMENT_VARIABLE)
    ? MONGODB_URI_ENVIRONMENT_VARIABLE
    : CREDENTIAL_ENVIRONMENT_VARIABLES.join('/');

  return readEnvironmentVariable(DATABASE_NAME_ENVIRONMENT_VARIABLE)
    ? `${uriSource} + ${DATABASE_NAME_ENVIRONMENT_VARIABLE}`
    : uriSource;
};

/** Masks the passwords of a MongoDB connection string, so it can be logged. */
export const redactMongoDBUri = (uri: string): string =>
  uri
    .replace(USER_INFO_PASSWORD_PATTERN, '$<prefix>:***@')
    .replace(PASSWORD_OPTION_PATTERN, '$<key>***');
