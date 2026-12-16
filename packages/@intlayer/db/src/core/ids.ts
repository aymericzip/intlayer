declare const tableBrand: unique symbol;

/**
 * Identifier of a record of `TableName`.
 *
 * A branded string, as in Convex: `insert` returns an `Id<'author'>`, and a
 * field declared with `id('author')` only accepts one. Ids are opaque to the
 * SDK (ObjectId with MongoDB, UUID with SQL): the storage adapter checks the
 * format.
 */
export type Id<TableName extends string = string> = string & {
  readonly [tableBrand]: TableName;
};

/** Longest id accepted by {@link normalizeId}: covers ObjectIds and UUIDs. */
const MAXIMUM_ID_LENGTH = 64;

/** Characters an opaque id may contain (hex, UUID dashes, base64url). */
const ID_PATTERN = /^[A-Za-z0-9_-]+$/;

/**
 * Turns an untrusted string (a URL parameter, a form value) into an
 * {@link Id} of `TableName`, after a format check.
 *
 * The check is deliberately loose: it rejects what can never be an id in any
 * adapter (empty, too long, unexpected characters), while the storage adapter
 * keeps the final word.
 *
 * @param _tableName - Table the id belongs to, used for typing only.
 * @param value - Candidate value.
 * @returns The value typed as `Id<TableName>`, or `null` when malformed.
 */
export const normalizeId = <TableName extends string>(
  _tableName: TableName,
  value: unknown
): Id<TableName> | null => {
  if (typeof value !== 'string') return null;
  if (value.length === 0 || value.length > MAXIMUM_ID_LENGTH) return null;
  if (!ID_PATTERN.test(value)) return null;

  return value as Id<TableName>;
};
