import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const hash = (value: string): Buffer =>
  createHash('sha256').update(value).digest();

/** Compares two secrets without leaking their content or length by timing. */
export const isSameSecret = (received: string, expected: string): boolean =>
  timingSafeEqual(hash(received), hash(expected));

/**
 * Checks the `X-Hub-Signature-256` header of a webhook delivery.
 *
 * @param rawBody - Body as received: parsing it again changes the signature.
 */
export const isValidWebhookSignature = (
  rawBody: Buffer,
  signature: string | undefined,
  webhookSecret: string
): boolean => {
  if (!signature) return false;

  const expected = createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  return isSameSecret(signature, `sha256=${expected}`);
};
