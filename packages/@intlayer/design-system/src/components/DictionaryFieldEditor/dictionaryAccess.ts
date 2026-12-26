import type { SessionAPI } from '@intlayer/backend-contract/session';
import { getTranslationChanges } from '@intlayer/core/dictionaryManipulator';
import type { Dictionary } from '@intlayer/types/dictionary';

/** Parts of the session the dictionary editors check. */
export type DictionaryAccessSession = Pick<
  SessionAPI,
  'permissions' | 'roles' | 'allowedLocales' | 'isDemo' | 'project'
>;

export type DictionaryAccess = {
  /**
   * What the member can save: anything, the translations of the unlocked
   * locales only, or nothing.
   */
  write: 'full' | 'translations' | 'none';
  /** Whether the member can delete a dictionary. */
  canDelete: boolean;
  /** Locales the member cannot write. */
  lockedLocales: string[];
};

/** Access without the Studio session, such as in the local editor. */
export const FULL_DICTIONARY_ACCESS: DictionaryAccess = {
  write: 'full',
  canDelete: true,
  lockedLocales: [],
};

const EDITOR_ROLES: SessionAPI['roles'] = [
  'admin',
  'org_admin',
  'project_admin',
  'project_user',
];

/**
 * What a member can do with the dictionaries of the project: the rules of the
 * backend, which stays the only real barrier.
 *
 * @param session - Current session, `null` or `undefined` without one.
 */
export const getDictionaryAccess = (
  session: DictionaryAccessSession | null | undefined
): DictionaryAccess => {
  if (!session) return FULL_DICTIONARY_ACCESS;

  const { permissions = [], roles = [], allowedLocales, isDemo } = session;
  const canDelete = !isDemo && permissions.includes('dictionary:admin');

  if (isDemo || !permissions.includes('dictionary:write')) {
    return { write: 'none', canDelete, lockedLocales: [] };
  }

  const isReviewer = !EDITOR_ROLES.some((role) => roles.includes(role));

  if (!isReviewer && !allowedLocales) {
    return { write: 'full', canDelete, lockedLocales: [] };
  }

  const { locales = [], defaultLocale } =
    session.project?.configuration?.internationalization ?? {};

  return {
    write: 'translations',
    canDelete,
    lockedLocales: locales.filter(
      (locale) =>
        (allowedLocales && !allowedLocales.includes(locale)) ||
        (isReviewer && locale === defaultLocale)
    ),
  };
};

/**
 * Whether the values shared by every locale are locked. Those of a dictionary
 * declared for a single locale belong to this locale.
 */
export const getAreSharedValuesLocked = (
  { write, lockedLocales }: DictionaryAccess,
  { locale }: Pick<Dictionary, 'locale'>
): boolean =>
  write === 'translations' &&
  (!locale || lockedLocales.includes(String(locale)));

/**
 * Whether the member can save an edited dictionary.
 *
 * @param access - Access of the member.
 * @param originalDictionary - Saved dictionary, absent for a new one.
 * @param dictionaryToSave - Saved dictionary with the edits applied.
 */
export const getCanSaveDictionary = (
  access: DictionaryAccess,
  originalDictionary: Dictionary | undefined,
  dictionaryToSave: Dictionary
): boolean => {
  if (access.write !== 'translations') return access.write === 'full';
  if (!originalDictionary?.id) return false;

  const { content: originalContent, ...originalFields } = originalDictionary;
  const { content, ...fields } = dictionaryToSave;

  if (JSON.stringify(originalFields) !== JSON.stringify(fields)) return false;

  const { locales, isStructureChanged } = getTranslationChanges(
    originalContent,
    content
  );

  return (
    !(
      isStructureChanged && getAreSharedValuesLocked(access, originalDictionary)
    ) && !locales.some((locale) => access.lockedLocales.includes(locale))
  );
};
