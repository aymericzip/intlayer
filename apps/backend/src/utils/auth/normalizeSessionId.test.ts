import { describe, expect, it } from 'bun:test';
import { Types } from 'mongoose';
import { normalizeSessionId } from './normalizeSessionId';

const hexadecimalId = '6b2c1c0450693186cafe2ad7';

describe('normalizeSessionId', () => {
  it('keeps a string', () => {
    expect(normalizeSessionId(hexadecimalId)).toBe(hexadecimalId);
  });

  it('reads an ObjectId', () => {
    expect(normalizeSessionId(new Types.ObjectId(hexadecimalId))).toBe(
      hexadecimalId
    );
  });

  it('reads an ObjectId that lost its prototype', () => {
    expect(normalizeSessionId({ ...new Types.ObjectId(hexadecimalId) })).toBe(
      hexadecimalId
    );
  });

  it('keeps the leading zeros of each part', () => {
    const paddedId = '00000100000200000300000f';

    expect(normalizeSessionId({ ...new Types.ObjectId(paddedId) })).toBe(
      paddedId
    );
  });

  it('reads the byte buffer of older bson versions', () => {
    expect(
      normalizeSessionId({
        buffer: new Uint8Array(Buffer.from(hexadecimalId, 'hex')),
      })
    ).toBe(hexadecimalId);
  });

  it('returns null without a usable id', () => {
    for (const storedId of [null, undefined, '', 42, {}, { i0: 1 }]) {
      expect(normalizeSessionId(storedId)).toBeNull();
    }
  });
});
