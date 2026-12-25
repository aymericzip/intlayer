import type {
  SiteEnvironment,
  SiteFeatures,
  SiteProject,
} from '@intlayer/backend-contract/siteFeatures';
import { BACKEND_URL } from '@intlayer/config/defaultValues';
import { DatabaseTableModel } from '@schemas/databaseTable.schema';
import { ExperimentModel } from '@schemas/experiment.schema';
import { FlagModel } from '@schemas/flag.schema';
import {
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
import type { Project } from '@/types/project.types';
import type { Session } from '@/types/session.types';

const PRODUCTION_ENVIRONMENT_NAME = 'Production';

/**
 * Features of a project: those of its pushed configuration, and those already
 * created in Studio, for a project that did not push it again since.
 */
const getProjectFeatures = async ({
  id: projectId,
  configuration,
  sidebarSections,
}: Project): Promise<SiteFeatures> => {
  const [flag, experiment, table] = await Promise.all([
    FlagModel.exists({ projectId }),
    ExperimentModel.exists({ projectId }),
    DatabaseTableModel.exists({ projectId, status: { $ne: 'archived' } }),
  ]);

  return {
    analytics: configuration?.analytics?.enabled === true,
    liveContent: configuration?.liveContent?.enabled === true,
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
 * Projects of the user whose application URL covers a site, with the features
 * they use.
 *
 * @param session - Session of the request.
 * @param url - Absolute URL of the site.
 */
export const findSiteProjects = async (
  session: Session,
  url: string
): Promise<SiteProject[]> => {
  const projects = await findAnalyticsProjectsByURL(session, url);

  return Promise.all(
    projects.map(async (project): Promise<SiteProject> => {
      const { configuration } = project;

      return {
        id: String(project.id),
        name: project.name,
        applicationURL: configuration?.editor?.applicationURL ?? '',
        backendURL: configuration?.studio?.backendURL ?? BACKEND_URL,
        liveContentURL: configuration?.liveContent?.url || null,
        environments: await getAllowedEnvironments(session, project),
        features: await getProjectFeatures(project),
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
