import type { Dictionary, LocalDictionaryId } from '@intlayer/types/dictionary';

/** An edited dictionary that differs from its saved version. */
export type ModifiedDictionary = {
  localId: LocalDictionaryId;
  /** Saved dictionary, absent when it only exists as an edit. */
  originalDictionary: Dictionary | undefined;
  /** Saved dictionary with the edits applied, ready to save. */
  dictionaryToSave: Dictionary;
};

/** Saved dictionary with its edits applied. */
export const mergeDictionaryEdits = (
  originalDictionary: Dictionary | undefined,
  editedDictionary: Dictionary
): Dictionary =>
  originalDictionary
    ? { ...originalDictionary, ...editedDictionary }
    : editedDictionary;

/** Fields without which a dictionary falls back to a default behavior. */
const CLEARABLE_FIELDS = ['variant', 'item', 'importMode'] as const;

/**
 * Sends the emptied fields of a CMS dictionary as `null`: JSON drops
 * `undefined`, and the backend keeps the stored value of a missing field.
 */
export const markClearedFields = (dictionary: Dictionary): Dictionary => {
  if (!dictionary.id) return dictionary;

  const clearedFields = CLEARABLE_FIELDS.filter(
    (field) =>
      Object.hasOwn(dictionary, field) && dictionary[field] === undefined
  );

  return {
    ...dictionary,
    ...Object.fromEntries(clearedFields.map((field) => [field, null])),
  };
};

/**
 * Whether applying the edits changes the saved dictionary. Edits may hold the
 * edited fields only (`{ content }`), so they are compared once merged.
 */
export const isDictionaryEdited = (
  editedDictionary: Dictionary | undefined,
  originalDictionary: Dictionary | undefined
): boolean =>
  editedDictionary !== undefined &&
  JSON.stringify(mergeDictionaryEdits(originalDictionary, editedDictionary)) !==
    JSON.stringify(originalDictionary);

/**
 * Lists the edited dictionaries that differ from their saved version.
 *
 * @param editedContent - Edited dictionaries, by local id.
 * @param originalDictionaries - Saved dictionaries, by local id.
 */
export const getModifiedDictionaries = (
  editedContent: Record<LocalDictionaryId, Dictionary> | undefined,
  originalDictionaries: Record<string, Dictionary>
): ModifiedDictionary[] =>
  Object.entries<Dictionary>(editedContent ?? {}).flatMap(
    ([localId, editedDictionary]) => {
      const originalDictionary = originalDictionaries[localId];

      if (!isDictionaryEdited(editedDictionary, originalDictionary)) return [];

      return [
        {
          localId: localId as LocalDictionaryId,
          originalDictionary,
          dictionaryToSave: mergeDictionaryEdits(
            originalDictionary,
            editedDictionary
          ),
        },
      ];
    }
  );
