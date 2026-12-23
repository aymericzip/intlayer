import { type Collection, type Db, MongoClient } from 'mongodb';
import type { ProjectDocument, ScreenshotDocument } from './types';

/**
 * Connection string of the showcase database, database included in the path
 * (e.g. `mongodb://showcase-prod:password@db.intlayer.org:27017/intlayer-showcase?tls=true&authSource=intlayer-showcase`).
 */
const SHOWCASE_MONGODB_URI_ENVIRONMENT_VARIABLE = 'SHOWCASE_MONGODB_URI';

/** `mongodb://` or `mongodb+srv://`, hosts, then a database name in the path. */
const DATABASE_IN_PATH_PATTERN = /^mongodb(?:\+srv)?:\/\/[^/?#]+\/[^/?#]+/;

/**
 * Reads `SHOWCASE_MONGODB_URI`. Refuses a URI without a database: the driver
 * would silently write to `test`, shared with whatever else uses the cluster.
 */
export const getShowcaseMongoDBUri = (): string => {
  const uri = process.env[SHOWCASE_MONGODB_URI_ENVIRONMENT_VARIABLE]?.trim();

  if (!uri) {
    throw new Error(
      `Showcase database is not configured: set ${SHOWCASE_MONGODB_URI_ENVIRONMENT_VARIABLE}`
    );
  }

  if (!DATABASE_IN_PATH_PATTERN.test(uri)) {
    // The URI holds a password: never echo it
    throw new Error(
      `${SHOWCASE_MONGODB_URI_ENVIRONMENT_VARIABLE} must name its database in the path (e.g. …:27017/intlayer-showcase)`
    );
  }

  return uri;
};

/** Builds the indexes the queries rely on; a no-op once they exist. */
const ensureIndexes = async (database: Db): Promise<void> => {
  await database.collection<ProjectDocument>('projects').createIndexes([
    { key: { websiteUrl: 1 }, name: 'websiteUrl_1', unique: true },
    { key: { createdAt: -1 }, name: 'createdAt_-1' },
  ]);
};

const connectShowcaseDatabase = async (): Promise<Db> => {
  const client = new MongoClient(getShowcaseMongoDBUri(), {
    appName: 'intlayer-showcase',
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5_000,
  });

  await client.connect();

  const database = client.db();
  await ensureIndexes(database);

  return database;
};

let databasePromise: Promise<Db> | undefined;

/** The showcase database, connected once per server process. */
export const getShowcaseDatabase = (): Promise<Db> => {
  databasePromise ??= connectShowcaseDatabase().catch((error: unknown) => {
    // Retry on the next request rather than caching the failure
    databasePromise = undefined;
    throw error;
  });

  return databasePromise;
};

/** Showcased projects. */
export const getProjectCollection = async (): Promise<
  Collection<ProjectDocument>
> => (await getShowcaseDatabase()).collection<ProjectDocument>('projects');

/** Screenshots of the projects, one per project, keyed by project id. */
export const getScreenshotCollection = async (): Promise<
  Collection<ScreenshotDocument>
> =>
  (await getShowcaseDatabase()).collection<ScreenshotDocument>('screenshots');
