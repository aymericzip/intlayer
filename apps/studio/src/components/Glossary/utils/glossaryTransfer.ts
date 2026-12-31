import type {
  AddGlossaryTermBody,
  GlossaryTermAPI,
  UpdateGlossaryTermBody,
} from '@intlayer/backend-contract/glossary';
import {
  type ImportReport,
  type JsonObject,
  readText,
  saveItems,
} from '#components/DataTransfer/importItems';
import {
  getAddedTerm,
  getGlossaryTermFormValues,
  getTermChanges,
  getTermKey,
  type GlossaryTermFormValues,
} from './glossaryTerms';

/** Fields of a term kept in a file. */
export const toPortableTerm = ({
  term,
  translate,
  translations,
  description,
}: GlossaryTermAPI): AddGlossaryTermBody => ({
  term,
  translate,
  translations,
  description,
});

/** Reads a term of a file. The translations that are not texts are left out. */
export const parseTerm = (
  entry: JsonObject
): GlossaryTermFormValues | undefined => {
  const term = readText(entry.term)?.trim();

  if (!term) return undefined;

  const translations = Object.fromEntries(
    Object.entries(entry.translations ?? {}).filter(
      (translation): translation is [string, string] =>
        typeof translation[1] === 'string'
    )
  );

  return {
    ...getGlossaryTermFormValues(),
    term,
    isKept: entry.translate === false,
    translations,
    description: readText(entry.description) ?? '',
  };
};

type TermWriter = {
  addTerm: (term: AddGlossaryTermBody) => Promise<unknown>;
  updateTerm: (
    termId: string,
    changes: UpdateGlossaryTermBody
  ) => Promise<unknown>;
};

/**
 * Adds the terms of a file, or updates those added in Studio. A term of the
 * configuration is read only: it is already in the glossary.
 *
 * @param importedTerms - Terms of the file.
 * @param storedTerms - Every term of the project.
 */
export const importGlossaryTerms = (
  importedTerms: GlossaryTermFormValues[],
  storedTerms: GlossaryTermAPI[],
  { addTerm, updateTerm }: TermWriter
): Promise<ImportReport> => {
  // Studio terms come last, and win over the same term of the configuration
  const termsByKey = new Map(
    [
      ...storedTerms.filter(({ source }) => source === 'configuration'),
      ...storedTerms.filter(({ source }) => source === 'studio'),
    ].map((storedTerm) => [getTermKey(storedTerm.term), storedTerm])
  );

  return saveItems(
    importedTerms,
    ({ term }) => term,
    async (values) => {
      const storedTerm = termsByKey.get(getTermKey(values.term));

      if (!storedTerm) {
        await addTerm(getAddedTerm(values));
      } else if (storedTerm.id) {
        const changes = getTermChanges(storedTerm, {
          ...values,
          // Kept when the file has none, like the translations
          description: values.description || (storedTerm.description ?? ''),
        });

        if (Object.keys(changes).length > 0) {
          await updateTerm(storedTerm.id, changes);
        }
      }
    }
  );
};
