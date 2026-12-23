import { Types } from 'mongoose';

/** Fields in which bson 7.3 and later keeps an ObjectId, 24 bits in each. */
const OBJECT_ID_FIELDS = ['i0', 'i1', 'i2', 'i3'] as const;

const MAX_24_BIT_INTEGER = 0xffffff;

/**
 * Rebuilds the hexadecimal id from the integer fields of an ObjectId.
 *
 * @param storedId - ObjectId that lost its prototype.
 * @returns The id, or `null` when a field is missing or out of range.
 */
const readObjectIdFields = (storedId: object): string | null => {
  const fields = storedId as Record<string, unknown>;
  let hexadecimalId = '';

  for (const fieldName of OBJECT_ID_FIELDS) {
    const fieldValue = fields[fieldName];

    if (
      typeof fieldValue !== 'number' ||
      !Number.isInteger(fieldValue) ||
      fieldValue < 0 ||
      fieldValue > MAX_24_BIT_INTEGER
    ) {
      return null;
    }

    hexadecimalId += fieldValue.toString(16).padStart(6, '0');
  }

  return hexadecimalId;
};

/**
 * Hexadecimal form of an id stored in a session. better-auth returns the
 * ObjectIds of its additional fields without their prototype, so `String(id)`
 * gives `[object Object]`.
 *
 * @param storedId - Id read from the session document.
 * @returns The id, or `null` when there is none.
 */
export const normalizeSessionId = (storedId: unknown): string | null => {
  if (!storedId) return null;
  if (typeof storedId === 'string') return storedId;
  if (typeof storedId !== 'object') return null;

  // bson before 7.3 keeps the bytes of an ObjectId in `buffer`
  if ('buffer' in storedId && storedId.buffer instanceof Uint8Array) {
    return Buffer.from(storedId.buffer).toString('hex');
  }

  const hexadecimalId = readObjectIdFields(storedId);
  if (hexadecimalId) return hexadecimalId;

  try {
    return new Types.ObjectId(storedId as Types.ObjectId).toHexString();
  } catch {
    return null;
  }
};
