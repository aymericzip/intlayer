import type {
  SiteEnvironment,
  SiteFeatures,
  SiteProject,
} from '@intlayer/backend-contract/siteFeatures';
import { BACKEND_URL } from '@intlayer/config/defaultValues';
import { AnalyticsRollupModel } from '@schemas/analyticsEvent.schema';
import { DatabaseTableModel } from '@schemas/databaseTable.schema';
import { ExperimentModel } from '@schemas/experiment.schema';
import { FlagModel } from '@schemas/flag.schema';
import {
  findAnalyticsProjectsByClientIds,
  findAnalyticsProjectsByURL,
  getReadableAnalyticsProject,
} from '@services/analyticsProjectAccess.service';
import { getOrganizationById } from '@services/organization.service';
import { isEnvironmentAllowed } from '@utils/environmentAccess';
import { GenericError } from '@utils/errors';
import { mapEnvironmentToAPI } from '@utils/mapper/project';
import { getMemberAccessConstraints } from '@utils/memberAccess';
import {
  computeEffectivePermission,
  getSessionRoles,
} from '@utils/permissions';
import { findSiteApplication } from '@utils/projectApplicationURLs';
import type { Project, ProjectConfiguration } from '@/types/project.types';
import type { Session } from '@/types/session.types';

const PRODUCTION_ENVIRONMENT_NAME = 'Production';

type SiteSettings = Pick<
  ProjectConfiguration,
  'studio' | 'liveContent' | 'analytics'
>;

/**
 * Features of a project: those of the pushed settings, and those already
 * used in Studio, for a project that did not push it again since.
 */
const getProjectFeatures = async (
  { id: projectId, sidebarSections }: Project,
  settings: SiteSettings
): Promise<SiteFeatures> => {
  const [pageView, flag, experiment, table] = await Promise.all([
    AnalyticsRollupModel.exists({ projectId, type: 'page_view' }),
    FlagModel.exists({ projectId }),
    ExperimentModel.exists({ projectId }),
    DatabaseTableModel.exists({ projectId, status: { $ne: 'archived' } }),
  ]);

  return {
    analytics: Boolean(settings.analytics?.enabled || pageView),
    liveContent: settings.liveContent?.enabled === true,
    flags: Boolean(sidebarSections?.flags || flag),
    experiments: Boolean(experiment),
    database: Boolean(sidebarSections?.database || table),
  };
};

/** Session of a request, without what depends on its selected project. */
const getProjectLimits = (
  session: Session,
  project: Project
): Pick<Session, 'allowedEnvironmentIds' | 'allowedLocales'> =>
  // The limits of an access key are its own
  session.accessKeyId
    ? session
    : getMemberAccessConstraints(project, String(session.user.id));

/** Environments of a project the user may open, production first. */
const getAllowedEnvironments = async (
  session: Session,
  project: Project
): Promise<SiteEnvironment[]> => {
  const organization = await getOrganizationById(project.organizationId);
  const limits = {
    ...getProjectLimits(session, project),
    accessKeyId: session.accessKeyId,
    roles: getSessionRoles({ ...session, organization, project }),
  };
  const environments = project.environments ?? [];
  const productionName = environments.find(({ isDefault }) => isDefault)?.name;

  return [
    { id: null, name: productionName ?? PRODUCTION_ENVIRONMENT_NAME },
    ...environments
      .filter(({ isDefault }) => !isDefault)
      .map(({ id, name }) => ({ id: String(id), name })),
  ].filter(({ id }) => isEnvironmentAllowed(limits, id));
};

/**
 * Settings of a site: those its environment pushed, else the project ones.
 *
 * @param project - Configuration of the project.
 * @param environment - Configuration of the environment serving the site.
 */
const getSiteSettings = (
  project: ProjectConfiguration | undefined,
  environment: ProjectConfiguration | undefined
): SiteSettings => ({
  studio: environment?.studio?.backendURL
    ? environment.studio
    : project?.studio,
  liveContent:
    environment?.liveContent?.enabled === undefined
      ? project?.liveContent
      : environment.liveContent,
  analytics:
    environment?.analytics?.enabled === undefined
      ? project?.analytics
      : environment.analytics,
});

/** Most access keys compared with the projects, for one site. */
const MAX_CLIENT_IDS = 5;

/**
 * Projects of the user served on a site, with the features they use. The
 * owner of an access key of the site wins: a domain can also be covered by the
 * project of its parent domain. The environment that serves the site comes
 * first and its settings win.
 *
 * @param session - Session of the request.
 * @param url - Absolute URL of the site.
 * @param clientIds - Access keys found on the site.
 */
export const findSiteProjects = async (
  session: Session,
  url: string,
  clientIds: string[] = []
): Promise<SiteProject[]> => {
  const owners = await findAnalyticsProjectsByClientIds(
    session,
    clientIds.slice(0, MAX_CLIENT_IDS)
  );
  const ownsAccessKey = owners.length > 0;
  const projects = ownsAccessKey
    ? owners
    : await findAnalyticsProjectsByURL(session, url);

  return Promise.all(
    projects.map(async (project): Promise<SiteProject> => {
      const site = findSiteApplication(project, url);
      const siteEnvironmentId = site?.environment
        ? String(site.environment.id)
        : null;
      const settings = getSiteSettings(
        project.configuration,
        site?.environment?.configuration
      );
      const environments = await getAllowedEnvironments(session, project);

      return {
        id: String(project.id),
        name: project.name,
        applicationURL: site?.applicationURL ?? '',
        ownsAccessKey,
        backendURL: settings.studio?.backendURL ?? BACKEND_URL,
        liveContentURL: settings.liveContent?.url || null,
        environments: environments.toSorted(
          (first, second) =>
            Number(second.id === siteEnvironmentId) -
            Number(first.id === siteEnvironmentId)
        ),
        features: await getProjectFeatures(project, settings),
      };
    })
  );
};

/**
 * Session of the same user on a project and an environment that are not the
 * selected ones: roles, permissions and limits are computed for that project,
 * so the usual permission checks apply to it.
 *
 * @param session - Session of the request.
 * @param projectId - Project to open.
 * @param environmentId - Environment to open, production when omitted.
 * @throws GenericError `PERMISSION_DENIED` or `ENVIRONMENT_NOT_FOUND`.
 */
export const getSiteProjectSession = async (
  session: Session,
  projectId: string,
  environmentId?: string
): Promise<Session> => {
  const project = await getReadableAnalyticsProject(session, projectId);
  const organization = await getOrganizationById(project.organizationId);
  const environment = environmentId
    ? project.environments?.find(({ id }) => String(id) === environmentId)
    : undefined;

  if (environmentId && !environment) {
    throw new GenericError('ENVIRONMENT_NOT_FOUND', { environmentId });
  }

  const roles = getSessionRoles({ ...session, organization, project });

  return {
    ...session,
    ...getProjectLimits(session, project),
    session: { ...session.session, activeEnvironmentId: environmentId },
    organization,
    project,
    environment: environment ? mapEnvironmentToAPI(environment) : null,
    roles,
    permissions: session.accessKeyId
      ? session.permissions
      : computeEffectivePermission(roles),
  };
};
