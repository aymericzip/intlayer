import type { Permission } from '@intlayer/backend-contract/session';
import { useSession } from '@intlayer/design-system/api';
import type { Locale } from '@intlayer/types/allLocales';
import { useCallback, useMemo } from 'react';
import {
  type DatabasePermission,
  getActionLockReason,
  hasDatabasePermission,
  isProductionEnvironment,
} from './utils/databaseAccess';

/**
 * Session data the database pages need: permissions, environment and locales
 * of the project.
 */
export const useDatabaseSession = () => {
  const { session } = useSession();

  const can = useCallback(
    (permission: DatabasePermission) =>
      hasDatabasePermission(session, permission),
    [session]
  );

  /** Why an action is disabled, `null` when allowed (UI-81, UI-82). */
  const getActionLock = useCallback(
    (permission: Permission, isTranslationAction?: boolean) =>
      getActionLockReason(session, permission, isTranslationAction),
    [session]
  );

  const internationalization =
    session?.project?.configuration?.internationalization;

  const locales = useMemo(
    () => (internationalization?.locales ?? []) as Locale[],
    [internationalization?.locales]
  );

  return {
    session,
    isSessionLoading: session === undefined,
    can,
    getActionLock,
    environment: session?.environment ?? null,
    isProduction: isProductionEnvironment(session?.environment),
    locales,
    defaultLocale: (internationalization?.defaultLocale ??
      locales[0] ??
      'en') as Locale,
  };
};
