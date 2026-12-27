import { type KeyObject, sign } from 'node:crypto';

/** GitHub refuses a token issued in the future: covers a clock running fast. */
const CLOCK_DRIFT_SECONDS = 60;
/** GitHub accepts 10 minutes at most. */
const LIFETIME_SECONDS = 9 * 60;

const encodeSegment = (value: object): string =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

/**
 * Creates the JWT authenticating the app itself, only accepted by the
 * endpoints managing its installations.
 *
 * @param appId - Id of the GitHub App.
 * @param privateKey - Private key of the GitHub App.
 * @param now - Current time, in milliseconds.
 */
export const createAppToken = (
  appId: string,
  privateKey: KeyObject,
  now: number = Date.now()
): string => {
  const nowInSeconds = Math.floor(now / 1000);
  const content = [
    encodeSegment({ alg: 'RS256', typ: 'JWT' }),
    encodeSegment({
      iat: nowInSeconds - CLOCK_DRIFT_SECONDS,
      exp: nowInSeconds + LIFETIME_SECONDS,
      iss: appId,
    }),
  ].join('.');

  const signature = sign('RSA-SHA256', Buffer.from(content), privateKey);

  return `${content}.${signature.toString('base64url')}`;
};
