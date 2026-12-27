import { createPrivateKey, type KeyObject } from 'node:crypto';

const DEFAULT_PORT = 3110;
const MINIMUM_SERVICE_SECRET_LENGTH = 32;

export type GitHubAppConfig = {
  port: number;
  appId: string;
  privateKey: KeyObject;
  /** Signs the webhook deliveries of GitHub. */
  webhookSecret: string;
  /** Authenticates the Intlayer backend. */
  serviceSecret: string;
};

type Environment = Record<string, string | undefined>;

/** Reads a PEM, whose line breaks may be escaped, or its base64. */
const parsePrivateKey = (value: string): KeyObject => {
  const pem = value.includes('-----BEGIN')
    ? value.replaceAll('\\n', '\n')
    : Buffer.from(value, 'base64').toString('utf-8');

  try {
    return createPrivateKey(pem);
  } catch {
    // The original error is dropped: it must not carry the key to the logs
    throw new Error('GITHUB_APP_PRIVATE_KEY is not a valid private key');
  }
};

const readRequired = (environment: Environment, name: string): string => {
  const value = environment[name]?.trim();

  if (!value) throw new Error(`${name} is not set`);

  return value;
};

/**
 * Reads the configuration of the service.
 *
 * @throws When a variable is missing or invalid, so the service never starts
 * with an unauthenticated endpoint.
 */
export const loadConfig = (environment: Environment): GitHubAppConfig => {
  const serviceSecret = readRequired(environment, 'GITHUB_APP_SERVICE_SECRET');

  if (serviceSecret.length < MINIMUM_SERVICE_SECRET_LENGTH) {
    throw new Error(
      `GITHUB_APP_SERVICE_SECRET must have at least ${MINIMUM_SERVICE_SECRET_LENGTH} characters`
    );
  }

  return {
    port: Number(environment.PORT) || DEFAULT_PORT,
    appId: readRequired(environment, 'GITHUB_APP_ID'),
    privateKey: parsePrivateKey(
      readRequired(environment, 'GITHUB_APP_PRIVATE_KEY')
    ),
    webhookSecret: readRequired(environment, 'GITHUB_APP_WEBHOOK_SECRET'),
    serviceSecret,
  };
};
