/**
 * Serializes a JSON value with object keys sorted at every level, so two
 * structurally equal values always give the same string (and the same hash).
 *
 * Array order is kept: it is meaningful (enum order, tuple positions).
 * `undefined` properties are dropped, as `JSON.stringify` does.
 *
 * @param value - Any JSON-compatible value.
 * @returns The canonical JSON string.
 */
export const toCanonicalJson = (value: unknown): string =>
  JSON.stringify(sortObjectKeys(value));

/** Returns a copy of `value` whose objects have their keys sorted. */
const sortObjectKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sortObjectKeys);
  if (value instanceof Date) return value.toISOString();
  if (typeof value !== 'object' || value === null) return value;

  const sortedObject: Record<string, unknown> = {};

  for (const key of Object.keys(value).sort()) {
    const entry = (value as Record<string, unknown>)[key];

    if (entry !== undefined) sortedObject[key] = sortObjectKeys(entry);
  }

  return sortedObject;
};

/** Hex encoding of a byte buffer. */
const toHex = (buffer: ArrayBuffer): string =>
  Array.from(new Uint8Array(buffer), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');

/**
 * SHA-256 of a string, through Web Crypto (Node 18+, browsers, edge runtimes).
 *
 * @param text - Text to hash, encoded as UTF-8.
 * @returns The digest, prefixed: `sha256:<hex>`.
 */
export const sha256 = async (text: string): Promise<string> => {
  const subtle = globalThis.crypto?.subtle;

  if (!subtle) {
    throw new Error('Web Crypto (crypto.subtle) is required to hash schemas.');
  }

  const digest = await subtle.digest('SHA-256', new TextEncoder().encode(text));

  return `sha256:${toHex(digest)}`;
};

/**
 * Hash of the canonical JSON of a value.
 *
 * @param value - Any JSON-compatible value.
 */
export const hashCanonicalJson = (value: unknown): Promise<string> =>
  sha256(toCanonicalJson(value));
