import {
  getContentNodeType,
  getNodeContent,
  isContentNode,
  setNodeContent,
} from '@intlayer/types/nodeType';

/**
 * Removes what a locale does not translate from its content: the fields
 * without value, and the nodes left with their attributes only. Written as
 * is, they would give invalid messages (`{count, plural, }`).
 *
 * @returns `undefined` when nothing is translated.
 *
 * @example
 * omitMissingContent({ title: 'Titre', hello: { $insert: undefined, $fields: ['name'] } });
 * // { title: 'Titre' }
 */
export const omitMissingContent = (content: unknown): unknown => {
  if (typeof content !== 'object' || content === null) return content;

  if (isContentNode(content)) {
    const nodeType = getContentNodeType(content)!;
    const nodeContent = omitMissingContent(getNodeContent(content, nodeType));

    return nodeContent === undefined
      ? undefined
      : setNodeContent(content, nodeType, nodeContent);
  }

  if (Array.isArray(content)) {
    // The items keep their position
    const items = content.map(omitMissingContent);

    return items.length > 0 && items.every((item) => item === undefined)
      ? undefined
      : items;
  }

  const fields = Object.entries(content);
  const translatedFields = fields
    .map(([name, value]) => [name, omitMissingContent(value)] as const)
    .filter(([, value]) => value !== undefined);

  return fields.length > 0 && translatedFields.length === 0
    ? undefined
    : Object.fromEntries(translatedFields);
};
