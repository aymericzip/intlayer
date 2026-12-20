import { logger } from '@logger';
import { connect, type Mongoose } from 'mongoose';
import {
  getMongoDBUri,
  getMongoDBUriSource,
  redactMongoDBUri,
} from './getMongoDBUri';
import { logMongoDBConnection } from './logMongoDBConnection';

/**
 * Connects Mongoose to the environment's MongoDB. Logs the target (password
 * masked) before connecting, so a hanging or refused connection shows where
 * it was going, then the live connection.
 */
export const connectMongoDB = async (): Promise<Mongoose> => {
  const uri = getMongoDBUri();

  logger.info(
    `MongoDB connecting to ${redactMongoDBUri(uri)} (from ${getMongoDBUriSource()})`
  );

  const mongooseInstance = await connect(uri);

  await logMongoDBConnection(mongooseInstance.connection.getClient());

  return mongooseInstance;
};
