import type { AddTagBody, ListedTagAPI } from '@intlayer/backend-contract/tag';
import {
  type ImportReport,
  type JsonObject,
  readText,
  saveItems,
} from '#components/DataTransfer/importItems';

/** Fields of a tag kept in a file. */
export const toPortableTag = ({
  key,
  name,
  description,
  instructions,
}: ListedTagAPI): AddTagBody => ({ key, name, description, instructions });

/** Reads a tag of a file: it needs a key. */
export const parseTag = (entry: JsonObject): AddTagBody | undefined => {
  const key = readText(entry.key)?.trim();

  if (!key) return undefined;

  return {
    key,
    name: readText(entry.name),
    description: readText(entry.description),
    instructions: readText(entry.instructions),
  };
};

type TagWriter = {
  addTag: (tag: AddTagBody) => Promise<unknown>;
  updateTag: (tagId: string, tag: AddTagBody) => Promise<unknown>;
};

/**
 * Adds the tags of a file, or updates those whose key exists.
 *
 * @param tags - Tags of the file.
 * @param storedTags - Every tag of the project.
 */
export const importTags = (
  tags: AddTagBody[],
  storedTags: ListedTagAPI[],
  { addTag, updateTag }: TagWriter
): Promise<ImportReport> => {
  // A tag only written in dictionaries has no id: it is created
  const tagIds = new Map(storedTags.map(({ key, id }) => [key, id]));

  return saveItems(
    tags,
    ({ key }) => key,
    (tag) => {
      const tagId = tagIds.get(tag.key);

      return tagId ? updateTag(tagId, tag) : addTag(tag);
    }
  );
};
