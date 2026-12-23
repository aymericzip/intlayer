import { getJsonRootObject, type OffsetSpan } from './findFieldDeclaration';
import {
  getPropertyKeyName,
  nodeEnd,
  nodeStart,
  type OxcNode,
} from './oxcUtils';

/** A parsed JSON, JSONC or JSON5 object, with the place of its keys. */
export type JsonDocument = {
  value: Record<string, unknown>;
  /**
   * Span of the property key at `keyPath` (quotes included), array items named
   * by their index. `undefined` when the document declares no such key.
   */
  getKeySpan: (keyPath: readonly string[]) => OffsetSpan | undefined;
};

/** Separator of the path segments, absent from the keys themselves. */
const PATH_SEPARATOR = '\u0000';

export const isPlainObject = (
  value: unknown
): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Parse a JSON, JSONC or JSON5 object, `null` when the text holds none.
 *
 * @example
 * parseJsonDocument('{ "content": { "title": {} } }')
 *   ?.getKeySpan(['content', 'title']);
 * // → { start: 15, end: 22 }
 */
export const parseJsonDocument = (text: string): JsonDocument | null => {
  const json = getJsonRootObject(text);

  if (!json) return null;

  const { rootObject, offsetShift } = json;
  const keySpans = new Map<string, OffsetSpan>();

  const readObject = (node: OxcNode, path: string[]): Record<string, unknown> =>
    Object.fromEntries(
      ((node['properties'] as OxcNode[] | undefined) ?? []).flatMap(
        (property) => {
          const keyNode = property['key'] as OxcNode | undefined;
          const key = getPropertyKeyName(keyNode);

          if (!keyNode || key === null) return [];

          const keyPath = [...path, key];

          keySpans.set(keyPath.join(PATH_SEPARATOR), {
            start: nodeStart(keyNode) - offsetShift,
            end: nodeEnd(keyNode) - offsetShift,
          });

          return [[key, readValue(property['value'], keyPath)]];
        }
      )
    );

  const readValue = (value: unknown, path: string[]): unknown => {
    const node = value as OxcNode | null | undefined;

    switch (node?.['type']) {
      case 'ObjectExpression':
        return readObject(node, path);
      case 'ArrayExpression':
        return (node['elements'] as unknown[]).map((element, index) =>
          readValue(element, [...path, String(index)])
        );
      case 'Literal':
        return node['value'];
      case 'UnaryExpression': {
        const operand = Number(readValue(node['argument'], path));

        return node['operator'] === '-' ? -operand : operand;
      }
      default:
        return undefined;
    }
  };

  return {
    value: readObject(rootObject, []),
    getKeySpan: (keyPath) => keySpans.get(keyPath.join(PATH_SEPARATOR)),
  };
};
