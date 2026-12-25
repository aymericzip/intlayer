import type { Locale } from '@intlayer/types/allLocales';
import { getOrganizationById } from '@services/organization.service';
import { getProjectById } from '@services/project.service';
import { Types } from 'mongoose';
import type { DatabaseActor, DatabaseScope } from '@/types/database.types';
import type { RecordOperationContext } from './databaseRecord.service';
import { getStorageLimitBytes } from './databaseStorage.service';
import { createTableResolver } from './databaseTable.service';
import { createRecordStore } from './recordStore';
import type { ProjectLocales } from './tableContext';

/** Default locale of a project that has not pushed its configuration yet. */
const FALLBACK_LOCALE = 'en' as Locale;

type ProjectDocument = Awaited<ReturnType<typeof getProjectById>>;
type OrganizationDocument = Awaited<ReturnType<typeof getOrganizationById>>;

/**
 * Locales of an environment, or of its project when the environment does not
 * override them. The default locale always comes first in the list.
 *
 * @param project - Project, with its environments.
 * @param environmentId - Environment, `null` for production.
 */
export const getScopeLocales = (
  project: Pick<ProjectDocument, 'environments' | 'configuration'>,
  environmentId: Types.ObjectId | null
): ProjectLocales => {
  const environment = environmentId
    ? project.environments?.find(
        (candidate) => String(candidate.id) === environmentId.toHexString()
      )
    : undefined;
  const environmentLocales = environment?.configuration?.internationalization;
  // Mongoose stores empty locales on an environment that only sets its URL
  const internationalization = environmentLocales?.locales?.length
    ? environmentLocales
    : project.configuration?.internationalization;
  const defaultLocale = (internationalization?.defaultLocale ??
    internationalization?.locales?.[0] ??
    FALLBACK_LOCALE) as Locale;
  const locales = (
    internationalization?.locales?.length
      ? internationalization.locales
      : [defaultLocale]
  ) as Locale[];

  return {
    defaultLocale,
    locales: locales.includes(defaultLocale)
      ? locales
      : [defaultLocale, ...locales],
  };
};

/** Everything a database operation needs, rebuilt outside a request. */
export type ScopeContext = {
  scope: DatabaseScope;
  project: ProjectDocument;
  organization: OrganizationDocument;
  locales: ProjectLocales;
  /** Record operations of the scope, written as `actor`. */
  createOperationContext: (actor: DatabaseActor) => RecordOperationContext;
};

/**
 * Loads the context of a project environment from the database: what a
 * background worker, or a request authenticated by the public token, needs
 * to run record operations.
 *
 * @param projectId - Project.
 * @param environmentId - Environment, `null` for production.
 * @throws GenericError when the project or its organization is gone.
 */
export const loadScopeContext = async (
  projectId: Types.ObjectId | string,
  environmentId: Types.ObjectId | string | null
): Promise<ScopeContext> => {
  const project = await getProjectById(projectId);
  const organization = await getOrganizationById(
    String(project.organizationId)
  );
  const scope: DatabaseScope = {
    organizationId: new Types.ObjectId(String(project.organizationId)),
    projectId: new Types.ObjectId(String(projectId)),
    environmentId: environmentId
      ? new Types.ObjectId(String(environmentId))
      : null,
  };
  const locales = getScopeLocales(project, scope.environmentId);

  return {
    scope,
    project,
    organization,
    locales,
    createOperationContext: (actor) => ({
      store: createRecordStore(scope),
      getTable: createTableResolver(scope, locales),
      actor,
      storageLimitBytes: getStorageLimitBytes(organization),
    }),
  };
};
