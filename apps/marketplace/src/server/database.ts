import { type Collection, type Db, MongoClient } from 'mongodb';
import type {
  MessageDocument,
  MissionDocument,
  PictureDocument,
  ReviewDocument,
  ReviewerDocument,
} from './types';

/**
 * Connection string of the marketplace database, database included in the
 * path (e.g. `mongodb://marketplace-prod:password@db.intlayer.org:27017/intlayer-marketplace?tls=true&authSource=intlayer-marketplace`).
 */
const MARKETPLACE_MONGODB_URI_ENVIRONMENT_VARIABLE = 'MARKETPLACE_MONGODB_URI';

/** `mongodb://` or `mongodb+srv://`, hosts, then a database name in the path. */
const DATABASE_IN_PATH_PATTERN = /^mongodb(?:\+srv)?:\/\/[^/?#]+\/[^/?#]+/;

/**
 * Reads `MARKETPLACE_MONGODB_URI`. Refuses a URI without a database: the
 * driver would silently write to `test`, shared with whatever else uses the
 * cluster.
 */
export const getMarketplaceMongoDBUri = (): string => {
  const uri = process.env[MARKETPLACE_MONGODB_URI_ENVIRONMENT_VARIABLE]?.trim();

  if (!uri) {
    throw new Error(
      `Marketplace database is not configured: set ${MARKETPLACE_MONGODB_URI_ENVIRONMENT_VARIABLE}`
    );
  }

  if (!DATABASE_IN_PATH_PATTERN.test(uri)) {
    // The URI holds a password: never echo it
    throw new Error(
      `${MARKETPLACE_MONGODB_URI_ENVIRONMENT_VARIABLE} must name its database in the path (e.g. …:27017/intlayer-marketplace)`
    );
  }

  return uri;
};

/** Builds the indexes the queries rely on; a no-op once they exist. */
const ensureIndexes = async (database: Db): Promise<void> => {
  await Promise.all([
    database.collection<ReviewerDocument>('reviewers').createIndexes([
      { key: { userId: 1 }, name: 'userId_1', unique: true },
      {
        key: { status: 1, averageRating: -1, totalMissions: -1 },
        name: 'status_1_averageRating_-1_totalMissions_-1',
      },
    ]),
    database.collection<MissionDocument>('missions').createIndexes([
      {
        key: { clientUserId: 1, createdAt: -1 },
        name: 'clientUserId_1_createdAt_-1',
      },
      {
        key: { reviewerId: 1, createdAt: -1 },
        name: 'reviewerId_1_createdAt_-1',
      },
    ]),
    database.collection<ReviewDocument>('reviews').createIndexes([
      { key: { missionId: 1 }, name: 'missionId_1', unique: true },
      {
        key: { reviewerId: 1, createdAt: -1 },
        name: 'reviewerId_1_createdAt_-1',
      },
    ]),
    database.collection<MessageDocument>('messages').createIndexes([
      {
        key: { missionId: 1, createdAt: 1 },
        name: 'missionId_1_createdAt_1',
      },
    ]),
  ]);
};

const connectMarketplaceDatabase = async (): Promise<Db> => {
  const client = new MongoClient(getMarketplaceMongoDBUri(), {
    appName: 'intlayer-marketplace',
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5_000,
  });

  await client.connect();

  const database = client.db();
  await ensureIndexes(database);

  return database;
};

let databasePromise: Promise<Db> | undefined;

/** The marketplace database, connected once per server process. */
export const getMarketplaceDatabase = (): Promise<Db> => {
  databasePromise ??= connectMarketplaceDatabase().catch((error: unknown) => {
    // Retry on the next request rather than caching the failure
    databasePromise = undefined;
    throw error;
  });

  return databasePromise;
};

const getCollection =
  <Document extends object>(name: string) =>
  async (): Promise<Collection<Document>> =>
    (await getMarketplaceDatabase()).collection<Document>(name);

/** Reviewer profiles, one per user. */
export const getReviewerCollection =
  getCollection<ReviewerDocument>('reviewers');

/** Booked missions. */
export const getMissionCollection = getCollection<MissionDocument>('missions');

/** Client reviews, one per completed mission. */
export const getReviewCollection = getCollection<ReviewDocument>('reviews');

/** Mission chat messages. */
export const getMessageCollection = getCollection<MessageDocument>('messages');

/** Resized reviewer pictures, keyed by `<reviewerId>-<kind>`. */
export const getPictureCollection = getCollection<PictureDocument>('pictures');
