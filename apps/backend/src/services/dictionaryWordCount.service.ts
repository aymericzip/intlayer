import { isNodeAttributeKey } from '@intlayer/types/nodeType';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { ProjectModel } from '@schemas/project.schema';

/**
 * Every string of a content tree, at any depth. Node attributes (`$variable`,
 * `$fields`, `$tags`…) are syntax, not text, so they are left out.
 */
export const extractStrings = (content: unknown): string[] => {
  if (typeof content === 'string') return [content];
  if (Array.isArray(content)) return content.flatMap(extractStrings);
  if (content && typeof content === 'object') {
    return Object.entries(content).flatMap(([key, value]) =>
      isNodeAttributeKey(key) ? [] : extractStrings(value)
    );
  }

  return [];
};

const countWords = (text: string): number =>
  text.trim().split(/\s+/).filter(Boolean).length;

/**
 * Keeps the dictionary ids that belong to a project the user is a member,
 * admin or creator of, so nobody counts another tenant's dictionaries.
 */
export const filterAccessibleDictionaryIds = async (
  dictionaryIds: string[],
  userId: string
): Promise<string[]> => {
  if (!dictionaryIds.length) return [];

  const projects = await ProjectModel.find(
    {
      $or: [
        { membersIds: userId },
        { adminsIds: userId },
        { creatorId: userId },
      ],
    },
    { _id: 1 }
  );
  const projectIds = projects.map((project) => String(project._id));

  const dictionaries = await DictionaryModel.find(
    { _id: { $in: dictionaryIds }, projectIds: { $in: projectIds } },
    { _id: 1 }
  );

  return dictionaries.map((dictionary) => String(dictionary._id));
};

/**
 * Counts the words of the latest version of each dictionary.
 *
 * @param dictionaryIds - Dictionaries already checked to be accessible.
 * @param locale - Locale whose content is counted; every string otherwise.
 */
export const countWordsFromDictionaries = async (
  dictionaryIds: string[],
  locale?: string
): Promise<number> => {
  if (!dictionaryIds.length) return 0;

  const dictionaries = await DictionaryModel.find({
    _id: { $in: dictionaryIds },
  });

  let total = 0;

  for (const dictionary of dictionaries) {
    const versionedContent = dictionary.content as
      | Map<string, { content?: unknown }>
      | undefined;
    if (!versionedContent) continue;

    const versions = Array.from(versionedContent.keys());
    const latestVersion = versions[versions.length - 1];
    if (latestVersion === undefined) continue;

    const content = versionedContent.get(latestVersion)?.content;
    if (!content) continue;

    const localeContent =
      typeof content === 'object' && locale
        ? ((content as Record<string, unknown>)[locale] ?? content)
        : content;

    total += extractStrings(localeContent).reduce(
      (sum, text) => sum + countWords(text),
      0
    );
  }

  return total;
};
