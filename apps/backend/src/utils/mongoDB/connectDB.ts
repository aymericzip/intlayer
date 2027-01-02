import { logger } from '@logger';
import { dropReplacedAnalyticsIndexes } from '@schemas/analyticsEvent.schema';
import { ensureRecordStoreIndexes } from '@services/database/recordStore';
import type { mongo } from 'mongoose';
import { connectMongoDB } from './connectMongoDB';
import { ensureModelIndexes } from './ensureModelIndexes';

export const connectDB = async (): Promise<mongo.MongoClient> => {
  try {
    const client = await connectMongoDB();

    // Mongoose builds every registered model's indexes on connection
    // (`autoIndex`), in the background. Waiting for that build, the server
    // starts only once unique and TTL indexes exist, and fails if one cannot
    // be built.
    await Promise.all(
      client
        .modelNames()
        .map((modelName) => ensureModelIndexes(client.model(modelName)))
    );
    await dropReplacedAnalyticsIndexes();
    // Intlayer Database record collections are not Mongoose models
    await ensureRecordStoreIndexes();

    return client.connection.getClient();
  } catch (error) {
    const errorMessage = `MongoDB connection error - ${(error as Error).message}`;

    logger.error(errorMessage);
    throw new Error(errorMessage);
  }
};
