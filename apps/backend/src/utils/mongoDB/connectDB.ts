import { logger } from '@logger';
import { ensureRecordStoreIndexes } from '@services/database/recordStore';
import type { mongo } from 'mongoose';
import { connectMongoDB } from './connectMongoDB';

// Store the DB client singleton
let dbClientInstance: mongo.MongoClient | null = null;

export const connectDB = async (): Promise<mongo.MongoClient> => {
  try {
    const client = await connectMongoDB();

    // Mongoose builds every registered model's indexes on connection
    // (`autoIndex`), in the background. `init()` returns that build, so the
    // server starts only once unique and TTL indexes exist, and fails if one
    // cannot be built.
    await Promise.all(
      client.modelNames().map((modelName) => client.model(modelName).init())
    );
    // Intlayer Database record collections are not Mongoose models
    await ensureRecordStoreIndexes();

    dbClientInstance = client.connection.getClient();

    return dbClientInstance;
  } catch (error) {
    const errorMessage = `MongoDB connection error - ${(error as Error).message}`;

    logger.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/**
 * Get the MongoDB client instance.
 * Must be called after connectDB() has been executed.
 */
export const getDBClient = (): mongo.MongoClient => {
  if (!dbClientInstance) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return dbClientInstance;
};
