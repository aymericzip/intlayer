import * as NodeTypes from '@intlayer/types/nodeType';

export type TranslationChanges = {
  /** Locales whose translations differ. */
  locales: string[];
  /**
   * Whether something else than a translation differs: a field added, removed
   * or retyped, or a value shared by every locale.
   */
  isStructureChanged: boolean;
};

const isRecord = (node: unknown): node is Record<string, unknown> =>
  typeof node === 'object' && node !== null && !Array.isArray(node);

/** Locale map of a translation node, `undefined` for any other node. */
const getTranslations = (
  node: unknown
): Record<string, unknown> | undefined => {
  if (!NodeTypes.isNodeOfType(node, NodeTypes.TRANSLATION)) return undefined;

  const translations = NodeTypes.getNodeContent(node, NodeTypes.TRANSLATION);

  return isRecord(translations) ? translations : undefined;
};

/** Keys of two records, each once. */
const getAllKeys = (
  first: Record<string, unknown>,
  second: Record<string, unknown>
): string[] => [...new Set([...Object.keys(first), ...Object.keys(second)])];

/** Structural equality, whatever the order of the keys. */
const isSameNode = (first: unknown, second: unknown): boolean => {
  if (Object.is(first, second)) return true;

  if (Array.isArray(first) && Array.isArray(second)) {
    return (
      first.length === second.length &&
      first.every((item, index) => isSameNode(item, second[index]))
    );
  }

  return (
    isRecord(first) &&
    isRecord(second) &&
    getAllKeys(first, second).every((key) =>
      isSameNode(first[key], second[key])
    )
  );
};

/**
 * Tells what differs between two versions of a content: the locales whose
 * translations changed, and whether anything else did. Used to check that a
 * member limited to some locales only wrote these.
 *
 * @param previous - Stored content.
 * @param next - Written content.
 *
 * @example
 * ```ts
 * getTranslationChanges(
 *   { title: t({ en: 'Home', fr: 'Acceuil' }) },
 *   { title: t({ en: 'Home', fr: 'Accueil' }) }
 * ); // { locales: ['fr'], isStructureChanged: false }
 * ```
 */
export const getTranslationChanges = (
  previous: unknown,
  next: unknown
): TranslationChanges => {
  const locales = new Set<string>();
  let isStructureChanged = false;

  const compare = (previousNode: unknown, nextNode: unknown): void => {
    const previousTranslations = getTranslations(previousNode);
    const nextTranslations = getTranslations(nextNode);

    if (previousTranslations && nextTranslations) {
      for (const locale of getAllKeys(previousTranslations, nextTranslations)) {
        if (
          !isSameNode(previousTranslations[locale], nextTranslations[locale])
        ) {
          locales.add(locale);
        }
      }

      const nodeKey = NodeTypes.getNodeKey(NodeTypes.TRANSLATION);
      const { [nodeKey]: _previous, ...previousAttributes } =
        previousNode as Record<string, unknown>;
      const { [nodeKey]: _next, ...nextAttributes } = nextNode as Record<
        string,
        unknown
      >;

      if (!isSameNode(previousAttributes, nextAttributes)) {
        isStructureChanged = true;
      }
      return;
    }

    if (
      Array.isArray(previousNode) &&
      Array.isArray(nextNode) &&
      previousNode.length === nextNode.length
    ) {
      previousNode.forEach((item, index) => compare(item, nextNode[index]));
      return;
    }

    if (
      !previousTranslations &&
      !nextTranslations &&
      isRecord(previousNode) &&
      isRecord(nextNode)
    ) {
      for (const key of getAllKeys(previousNode, nextNode)) {
        compare(previousNode[key], nextNode[key]);
      }
      return;
    }

    if (!isSameNode(previousNode, nextNode)) isStructureChanged = true;
  };

  compare(previous, next);

  return { locales: [...locales], isStructureChanged };
};
