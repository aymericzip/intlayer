/**
 * Connection string of the environment's MongoDB, database included in the
 * path (e.g. `mongodb://user:password@host:27017/intlayer-dev?tls=true`).
 */
const MONGODB_URI_ENVIRONMENT_VARIABLE = 'MONGODB_URI';

/**
 * The password of the user info. Greedy up to the last `@`, so an unencoded
 * `@` in the password is hidden too.
 */
const USER_INFO_PASSWORD_PATTERN =
  /^(?<prefix>mongodb(?:\+srv)?:\/\/[^:@/]*):.*@/;

/** An option whose name contains `password` (e.g. `tlsCertificateKeyFilePassword`). */
const PASSWORD_OPTION_PATTERN = /(?<key>[?&][^=&]*password[^=&]*=)[^&]*/gi;

/**
 * Reads `MONGODB_URI`. Read on every call rather than cached at import time
 * because `index.ts` loads the `.env` files after the module graph is evaluated.
 */
export const getMongoDBUri = (): string => {
  const uri = process.env[MONGODB_URI_ENVIRONMENT_VARIABLE]?.trim();

  if (!uri) {
    throw new Error(
      `MongoDB is not configured: set ${MONGODB_URI_ENVIRONMENT_VARIABLE}`
    );
  }

  return uri;
};

/** Masks the passwords of a MongoDB connection string, so it can be logged. */
export const redactMongoDBUri = (uri: string): string =>
  uri
    .replace(USER_INFO_PASSWORD_PATTERN, '$<prefix>:***@')
    .replace(PASSWORD_OPTION_PATTERN, '$<key>***');
