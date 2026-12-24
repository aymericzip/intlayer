import type { ContentFieldPath } from '@intlayer/backend-contract/defineRoute';
import {
  type ContentSyntaxError,
  v9ToV10Content,
  v10ToV9Content,
} from '@intlayer/core/messageFormat';

/** Segment of a {@link ContentFieldPath} standing for every array item. */
const EVERY_ITEM_SEGMENT = '*';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Applies `convert` to the value at `path`, copying only the objects and
 * arrays along the path: the payload itself is never mutated. A missing
 * segment leaves the payload as it is.
 */
const convertAtPath = (
  value: unknown,
  path: readonly string[],
  convert: (content: unknown) => unknown
): unknown => {
  if (path.length === 0) {
    return value === undefined || value === null ? value : convert(value);
  }

  const [segment, ...remainingPath] = path;

  if (segment === EVERY_ITEM_SEGMENT) {
    return Array.isArray(value)
      ? value.map((item) => convertAtPath(item, remainingPath, convert))
      : value;
  }

  if (!isRecord(value) || !Object.hasOwn(value, segment)) return value;

  return {
    ...value,
    [segment]: convertAtPath(value[segment], remainingPath, convert),
  };
};

/**
 * Converts the dictionary contents found at `paths` in a payload.
 *
 * @example
 * convertContentFields({ data: [{ content: { $t: { en: 'Hi' } } }] }, [['data', '*', 'content']], toV9);
 * // { data: [{ content: { nodeType: 'translation', translation: { en: 'Hi' } } }] }
 */
export const convertContentFields = <Payload>(
  payload: Payload,
  paths: readonly ContentFieldPath[],
  convert: (content: unknown) => unknown
): Payload =>
  paths.reduce<unknown>(
    (currentPayload, path) => convertAtPath(currentPayload, path, convert),
    payload
  ) as Payload;

/**
 * Converts the contents a v9 client sends to the `$` syntax. A node that
 * cannot be converted is reported and kept as written, as a v9 backend
 * stored it.
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Removed once the backend stops
 * serving these clients.
 */
export const toV10ContentFields = <Payload>(
  payload: Payload,
  paths: readonly ContentFieldPath[],
  onError: (error: ContentSyntaxError) => void
): Payload =>
  convertContentFields(payload, paths, (content) =>
    v9ToV10Content(content, { onError })
  );

/**
 * Converts the contents served to a v9 client to its `nodeType` syntax.
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Removed once the backend stops
 * serving these clients.
 */
export const toV9ContentFields = <Payload>(
  payload: Payload,
  paths: readonly ContentFieldPath[]
): Payload =>
  convertContentFields(payload, paths, (content) => v10ToV9Content(content));
