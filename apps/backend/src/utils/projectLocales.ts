import type { Locale } from '@intlayer/types/allLocales';
import type { ProjectLocales } from '@services/database/tableContext';
import type { SessionContext } from '@/types/session.types';

/** Default locale of a project that has not pushed its configuration yet. */
const FALLBACK_LOCALE = 'en' as Locale;

/** Locales of the project, from the environment or the project configuration. */
export const getProjectLocales = (
  session: Pick<SessionContext, 'environment' | 'project'>
): ProjectLocales => {
  const environmentLocales =
    session.environment?.configuration?.internationalization;
  // Mongoose stores empty locales on an environment that only sets its URL
  const internationalization = environmentLocales?.locales?.length
    ? environmentLocales
    : session.project?.configuration?.internationalization;
  const defaultLocale =
    internationalization?.defaultLocale ??
    internationalization?.locales?.[0] ??
    FALLBACK_LOCALE;
  const locales = internationalization?.locales?.length
    ? internationalization.locales
    : [defaultLocale];

  return {
    locales: locales.includes(defaultLocale)
      ? locales
      : [defaultLocale, ...locales],
    defaultLocale,
  };
};
