import type { EnvironmentAPI } from '@intlayer/backend-contract/project';
import type {
  Permission,
  SessionAPI,
} from '@intlayer/backend-contract/session';
import type { Locale } from '@intlayer/types/allLocales';

/** Permissions of Intlayer Database (spec §10.2.2). */
export type DatabasePermission = Extract<
  Permission,
  `databaseSchema:${string}` | `databaseRecord:${string}`
>;

/** Parts of the session the database pages check. */
export type DatabaseAccessSession = Pick<
  SessionAPI,
  'permissions' | 'roles' | 'allowedLocales'
>;

/**
 * Whether the session holds a permission. The UI only disables or hides
 * controls: the backend stays the only real barrier (UI-81).
 *
 * @param session - Current session, possibly not loaded.
 * @param permission - Permission to check.
 */
export const hasDatabasePermission = (
  session: Pick<SessionAPI, 'permissions'> | null | undefined,
  permission: DatabasePermission
): boolean => session?.permissions?.includes(permission) ?? false;

/**
 * Whether the member only reviews translations (`project_reviewer` without
 * an editing role, UI-82).
 *
 * @param session - Current session.
 */
export const isTranslationReviewer = (
  session: Pick<SessionAPI, 'roles'> | null | undefined
): boolean => {
  const roles = session?.roles ?? [];

  return (
    roles.includes('project_reviewer') &&
    !roles.includes('project_admin') &&
    !roles.includes('project_user')
  );
};

/** Why a field cannot be edited. */
export type FieldLockReason =
  /** No `databaseRecord:write`. */
  | 'permission'
  /** Locale outside `allowedLocales` (UI-37). */
  | 'locale'
  /** Monolingual field, for a member restricted to some locales (UI-37). */
  | 'monolingual'
  /** Translation reviewer: source locale or monolingual field (UI-82). */
  | 'reviewer';

/** Field being checked by {@link getFieldLockReason}. */
export type FieldLockInput = {
  translatable: boolean;
  /** Locale of the value, for a translatable field. */
  locale?: Locale;
  sourceLocale: Locale;
};

/**
 * Tells whether a member can edit a value of a record, and why not:
 * the same rules the backend applies (spec §10.2.4, point 4).
 *
 * @param session - Current session.
 * @param field - Field and locale edited.
 * @returns The reason, or `null` when the value is editable.
 */
export const getFieldLockReason = (
  session: DatabaseAccessSession | null | undefined,
  { translatable, locale, sourceLocale }: FieldLockInput
): FieldLockReason | null => {
  if (!hasDatabasePermission(session, 'databaseRecord:write')) {
    return 'permission';
  }

  if (
    isTranslationReviewer(session) &&
    (!translatable || !locale || locale === sourceLocale)
  ) {
    return 'reviewer';
  }

  // A reviewer limited to some locales is limited there too
  const allowedLocales = session?.allowedLocales;

  // `null` or absent: every locale is allowed
  if (!allowedLocales) return null;
  if (!translatable) return 'monolingual';
  if (locale && !allowedLocales.includes(locale)) return 'locale';

  return null;
};

/** Why an action button is disabled. */
export type ActionLockReason = Extract<
  FieldLockReason,
  'permission' | 'reviewer'
>;

/**
 * Tells whether a member can run an action, and why not. A reviewer holds
 * `databaseRecord:write` for translations only: creating, deleting,
 * importing or editing variants stays closed (spec §10.2.3, note 4).
 *
 * @param session - Current session.
 * @param permission - Permission the action needs.
 * @param isTranslationAction - The action only writes translations (save of
 * an existing record, Auto-fill).
 * @returns The reason, or `null` when the action is allowed.
 */
export const getActionLockReason = (
  session: Pick<SessionAPI, 'permissions' | 'roles'> | null | undefined,
  permission: DatabasePermission,
  isTranslationAction = false
): ActionLockReason | null => {
  if (!hasDatabasePermission(session, permission)) return 'permission';

  if (
    permission === 'databaseRecord:write' &&
    !isTranslationAction &&
    isTranslationReviewer(session)
  ) {
    return 'reviewer';
  }

  return null;
};

/**
 * Whether the environment is production: no environment selected, or the
 * default one (spec §5.6).
 *
 * @param environment - Environment of the session.
 */
export const isProductionEnvironment = (
  environment: Pick<EnvironmentAPI, 'isDefault'> | null | undefined
): boolean => !environment || environment.isDefault;
