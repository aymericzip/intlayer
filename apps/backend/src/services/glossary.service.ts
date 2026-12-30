import { getGlossaryTermKey, mergeGlossaries } from '@intlayer/ai';
import type { Locale } from '@intlayer/types/allLocales';
import type { GlossaryTerm } from '@intlayer/types/config';
import { GlossaryTermModel } from '@schemas/glossaryTerm.schema';
import { GenericError } from '@utils/errors';
import { Types } from 'mongoose';
import type {
  GlossaryTermData,
  GlossaryTermDocument,
} from '@/types/glossary.types';
import type { Project, ProjectAPI } from '@/types/project.types';
import { isDuplicateKeyError } from './database/recordStore';

type ProjectId = Project['id'] | string;

const toObjectId = (id: ProjectId): Types.ObjectId =>
  new Types.ObjectId(String(id));

/** Answers a term declared twice with its own error. */
const throwWriteError = (error: unknown, term: string | undefined): never => {
  if (isDuplicateKeyError(error)) {
    throw new GenericError('GLOSSARY_TERM_ALREADY_EXISTS', { term });
  }

  throw error;
};

/** Terms added in Studio, by alphabetical order. */
export const findGlossaryTerms = async (
  projectId: ProjectId
): Promise<GlossaryTermDocument[]> =>
  await GlossaryTermModel.find({ projectId: toObjectId(projectId) }).sort({
    termKey: 1,
  });

/**
 * Term of a project added in Studio.
 *
 * @throws GenericError `GLOSSARY_TERM_NOT_FOUND`.
 */
export const getGlossaryTerm = async (
  projectId: ProjectId,
  termId: string
): Promise<GlossaryTermDocument> => {
  const glossaryTerm = await GlossaryTermModel.findOne({
    _id: toObjectId(termId),
    projectId: toObjectId(projectId),
  });

  if (!glossaryTerm) {
    throw new GenericError('GLOSSARY_TERM_NOT_FOUND', { termId });
  }

  return glossaryTerm;
};

/** Translations that hold a text. */
const omitEmptyTranslations = (
  translations: GlossaryTerm['translations'] = {}
): NonNullable<GlossaryTerm['translations']> =>
  Object.fromEntries(
    Object.entries(translations).filter(([, translation]) => translation)
  );

/**
 * Adds a term to the glossary of a project.
 *
 * @throws GenericError `GLOSSARY_TERM_ALREADY_EXISTS`.
 */
export const createGlossaryTerm = async (
  { term, translate = true, translations, description }: GlossaryTerm,
  owner: Pick<GlossaryTermData, 'projectId' | 'organizationId' | 'creatorId'>
): Promise<GlossaryTermDocument> => {
  try {
    return await GlossaryTermModel.create({
      ...owner,
      term,
      termKey: getGlossaryTermKey(term),
      translate,
      translations: omitEmptyTranslations(translations),
      description,
    });
  } catch (error) {
    return throwWriteError(error, term);
  }
};

/**
 * Updates a term. Each translation is written on its own, so that two
 * translators filling different locales never erase each other.
 *
 * @param changes - Fields to change. An empty translation is removed.
 * @throws GenericError `GLOSSARY_TERM_NOT_FOUND`, `GLOSSARY_TERM_ALREADY_EXISTS`.
 */
export const updateGlossaryTerm = async (
  projectId: ProjectId,
  termId: string,
  { term, translate, translations = {}, description }: Partial<GlossaryTerm>
): Promise<GlossaryTermDocument> => {
  const translationEntries = Object.entries(translations);
  const updatedFields = {
    ...(term !== undefined && { term, termKey: getGlossaryTermKey(term) }),
    ...(translate !== undefined && { translate }),
    ...(description !== undefined && { description }),
    ...Object.fromEntries(
      translationEntries
        .filter(([, translation]) => translation)
        .map(([locale, translation]) => [`translations.${locale}`, translation])
    ),
  };
  const removedFields = Object.fromEntries(
    translationEntries
      .filter(([, translation]) => !translation)
      .map(([locale]) => [`translations.${locale}`, 1])
  );

  try {
    const glossaryTerm = await GlossaryTermModel.findOneAndUpdate(
      { _id: toObjectId(termId), projectId: toObjectId(projectId) },
      { $set: updatedFields, $unset: removedFields },
      { returnDocument: 'after' }
    );

    if (!glossaryTerm) {
      throw new GenericError('GLOSSARY_TERM_NOT_FOUND', { termId });
    }

    return glossaryTerm;
  } catch (error) {
    return throwWriteError(error, term);
  }
};

/**
 * Deletes a term added in Studio.
 *
 * @throws GenericError `GLOSSARY_TERM_NOT_FOUND`.
 */
export const deleteGlossaryTerm = async (
  projectId: ProjectId,
  termId: string
): Promise<GlossaryTermDocument> => {
  const glossaryTerm = await GlossaryTermModel.findOneAndDelete({
    _id: toObjectId(termId),
    projectId: toObjectId(projectId),
  });

  if (!glossaryTerm) {
    throw new GenericError('GLOSSARY_TERM_NOT_FOUND', { termId });
  }

  return glossaryTerm;
};

/** What a write changes, for the permission check. */
export type GlossaryChanges = {
  /**
   * Locales whose translation changes, when nothing else does. Absent when
   * the write reaches every locale: the term, its meaning, whether it is
   * translated.
   */
  translatedLocales?: Locale[];
};

/**
 * What a new term changes. A term with translations only acts on their
 * locales, so a translator can add one for the languages they are given.
 */
export const getCreationChanges = ({
  translate,
  translations,
}: GlossaryTerm): GlossaryChanges => {
  const locales = Object.keys(omitEmptyTranslations(translations)) as Locale[];

  return translate === false || locales.length === 0
    ? {}
    : { translatedLocales: locales };
};

/**
 * What an update changes in a stored term.
 *
 * @param storedTerm - Term before the update.
 * @param changes - Fields sent by the client.
 */
export const getUpdateChanges = (
  storedTerm: Pick<
    GlossaryTermData,
    'term' | 'translate' | 'translations' | 'description'
  >,
  { term, translate, translations = {}, description }: Partial<GlossaryTerm>
): GlossaryChanges => {
  const isSharedValueChanged =
    (term !== undefined && term !== storedTerm.term) ||
    (translate !== undefined && translate !== storedTerm.translate) ||
    (description !== undefined &&
      description !== (storedTerm.description ?? ''));

  if (isSharedValueChanged) return {};

  return {
    translatedLocales: (Object.keys(translations) as Locale[]).filter(
      (locale) =>
        (translations[locale] || '') !==
        (storedTerm.translations?.[locale] || '')
    ),
  };
};

/**
 * Terms the AI translations of a project follow. The configuration wins over
 * the terms added in Studio.
 *
 * @param project - Project of the content.
 * @param configurationGlossary - Glossary replacing the pushed one, such as
 * the local configuration sent by the CLI.
 */
export const getProjectGlossary = async (
  project: Pick<Project | ProjectAPI, 'id' | 'configuration'>,
  configurationGlossary?: readonly GlossaryTerm[]
): Promise<GlossaryTerm[]> => {
  const studioTerms = await findGlossaryTerms(project.id);

  return mergeGlossaries(
    configurationGlossary ?? project.configuration?.ai?.glossary,
    studioTerms.map(({ term, translate, translations, description }) => ({
      term,
      translate,
      translations,
      description,
    }))
  );
};
