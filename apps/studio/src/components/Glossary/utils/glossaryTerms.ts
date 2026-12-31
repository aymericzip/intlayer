import type {
  AddGlossaryTermBody,
  GlossaryTermAPI,
  UpdateGlossaryTermBody,
} from '@intlayer/backend-contract/glossary';

/** Values of the form that adds or edits a term. */
export type GlossaryTermFormValues = {
  term: string;
  isKept: boolean;
  /** Translation by locale, empty where there is none. */
  translations: Partial<Record<string, string>>;
  description: string;
};

/** The backend compares terms the same way. */
export const getTermKey = (term: string): string =>
  term.trim().normalize('NFC').toLowerCase();

/**
 * Values the form starts with.
 *
 * @param term - Edited term, absent for a new one.
 */
export const getGlossaryTermFormValues = (
  term?: GlossaryTermAPI
): GlossaryTermFormValues => ({
  term: term?.term ?? '',
  isKept: term ? !term.translate : false,
  translations: { ...term?.translations },
  description: term?.description ?? '',
});

/** Translations that hold a text. */
const getFilledTranslations = (
  translations: GlossaryTermFormValues['translations']
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(translations).flatMap(([locale, translation]) =>
      translation?.trim() ? [[locale, translation.trim()]] : []
    )
  );

/** Body that creates the term. */
export const getAddedTerm = ({
  term,
  isKept,
  translations,
  description,
}: GlossaryTermFormValues): AddGlossaryTermBody => ({
  term: term.trim(),
  translate: !isKept,
  translations: isKept ? {} : getFilledTranslations(translations),
  ...(description.trim() && { description: description.trim() }),
});

/**
 * Body that updates a term, with the changed values only: the backend refuses
 * a translator who sends more than the translations of their languages.
 */
export const getTermChanges = (
  storedTerm: GlossaryTermAPI,
  values: GlossaryTermFormValues
): UpdateGlossaryTermBody => {
  const term = values.term.trim();
  const description = values.description.trim();
  const changedTranslations = Object.fromEntries(
    Object.entries(values.translations).flatMap(([locale, translation]) => {
      const text = translation?.trim() ?? '';

      return text === (storedTerm.translations[locale] ?? '')
        ? []
        : [[locale, text]];
    })
  );

  return {
    ...(term !== storedTerm.term && { term }),
    ...(values.isKept === storedTerm.translate && {
      translate: !values.isKept,
    }),
    ...(description !== (storedTerm.description ?? '') && { description }),
    ...(Object.keys(changedTranslations).length > 0 && {
      translations: changedTranslations,
    }),
  };
};

/**
 * Terms matching the search in the term, its translations or its meaning.
 *
 * @param terms - Terms of the project.
 * @param search - Text typed in the search field.
 */
export const filterGlossaryTerms = (
  terms: GlossaryTermAPI[],
  search: string
): GlossaryTermAPI[] => {
  const query = search.trim().toLowerCase();

  if (!query) return terms;

  return terms.filter(({ term, description, translations }) =>
    [term, description, ...Object.values(translations)].some((text) =>
      text?.toLowerCase().includes(query)
    )
  );
};

/** Ids of the Studio terms the configuration declares too, and so replaces. */
export const getOverriddenTermIds = (terms: GlossaryTermAPI[]): Set<string> => {
  const configurationKeys = new Set(
    terms
      .filter(({ source }) => source === 'configuration')
      .map(({ term }) => getTermKey(term))
  );

  return new Set(
    terms.flatMap(({ id, source, term }) =>
      id && source === 'studio' && configurationKeys.has(getTermKey(term))
        ? [id]
        : []
    )
  );
};
