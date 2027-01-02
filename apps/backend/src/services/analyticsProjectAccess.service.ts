import {
  findOrganizations,
  getOrganizationById,
} from '@services/organization.service';
import { findProjects, getProjectById } from '@services/project.service';
import { GenericError } from '@utils/errors';
import { escapeRegularExpression } from '@utils/escapeRegularExpression';
import { getSessionRoles, hasPermission } from '@utils/permissions';
import { findSiteApplication } from '@utils/projectApplicationURLs';
import type { Organization } from '@/types/organization.types';
import type { Project } from '@/types/project.types';
import type { SessionContext } from '@/types/session.types';

/** Most projects compared with one page. */
const MAX_MATCHING_PROJECTS = 100;

/**
 * Whether a session may read the analytics of a project, which does not have
 * to be the selected one: roles are computed for that project.
 *
 * @param session - Session of the request.
 * @param organization - Organization of the project.
 * @param project - Project to read.
 */
export const canReadProjectAnalytics = (
  session: SessionContext,
  organization: Organization,
  project: Project
): boolean => {
  const isAccessKey = session.authType === 'oauth2';

  // An access key only opens its own project
  if (isAccessKey && String(session.project?.id) !== String(project.id)) {
    return false;
  }

  const projectContext: SessionContext = {
    ...session,
    organization,
    project,
    // Computed for the selected project, except the grants of an access key
    permissions: isAccessKey ? session.permissions : undefined,
  };

  return Boolean(
    hasPermission(
      getSessionRoles(projectContext),
      'analytics:read'
    )(projectContext)
  );
};

/**
 * Returns a project by id, once its analytics may be read.
 *
 * @throws GenericError `PROJECT_NOT_DEFINED` or `PERMISSION_DENIED`.
 */
export const getReadableAnalyticsProject = async (
  session: SessionContext,
  projectId: string
): Promise<Project> => {
  const project = await getProjectById(projectId);
  const organization = await getOrganizationById(project.organizationId);

  if (!canReadProjectAnalytics(session, organization, project)) {
    throw new GenericError('PERMISSION_DENIED');
  }

  return project;
};

/**
 * Pattern of the application URLs whose domain is `hostname` or one of its
 * parents.
 *
 * @example
 * getApplicationURLPattern('fr.example.com').test('https://example.com'); // true
 */
export const getApplicationURLPattern = (hostname: string): RegExp => {
  const labels = hostname.split('.');
  const domains = labels
    .map((_, index) => labels.slice(index).join('.'))
    .map(escapeRegularExpression);

  return new RegExp(
    `^https?://(?:www\\.)?(?:${domains.join('|')})(?::\\d+)?(?:[/?#]|$)`,
    'i'
  );
};

/** Keeps the projects whose analytics the session may read. */
const keepReadableProjects = async (
  session: SessionContext,
  projects: Project[]
): Promise<Project[]> => {
  if (projects.length === 0) return [];

  const organizations = await findOrganizations(
    { _id: { $in: projects.map(({ organizationId }) => organizationId) } },
    0,
    projects.length
  );
  const organizationsById = new Map(
    organizations.map((organization) => [String(organization.id), organization])
  );

  return projects.filter((project) => {
    const organization = organizationsById.get(String(project.organizationId));

    return (
      organization !== undefined &&
      canReadProjectAnalytics(session, organization, project)
    );
  });
};

/**
 * Finds the projects owning access keys, among those whose analytics the
 * session may read. The keys are public: they only select a project.
 *
 * @param session - Session of the request.
 * @param clientIds - Public ids of the access keys.
 */
export const findAnalyticsProjectsByClientIds = async (
  session: SessionContext,
  clientIds: string[]
): Promise<Project[]> => {
  if (clientIds.length === 0) return [];

  return keepReadableProjects(
    session,
    await findProjects(
      { 'oAuth2Access.clientId': { $in: clientIds } },
      0,
      MAX_MATCHING_PROJECTS
    )
  );
};

/** Length of the domain of a project that covers a page. */
const getMatchingDomainLength = (project: Project, url: string): number => {
  const site = findSiteApplication(project, url);

  return site
    ? new URL(site.applicationURL).hostname.replace(/^www\./, '').length
    : 0;
};

/**
 * Finds the projects a page belongs to, from the application URL of the
 * project or of one of its environments, among those whose analytics the
 * session may read. Every organization of the user is searched, not only the
 * selected one. The most precise domain comes first: `app.example.com` over
 * `example.com`.
 *
 * @param session - Session of the request.
 * @param url - Absolute URL of the page.
 */
export const findAnalyticsProjectsByURL = async (
  session: SessionContext,
  url: string
): Promise<Project[]> => {
  if (!URL.canParse(url)) return [];

  const { hostname } = new URL(url);
  if (!hostname) return [];

  const pattern = getApplicationURLPattern(hostname);
  const candidates = await findProjects(
    {
      $or: [
        { 'configuration.editor.applicationURL': pattern },
        { 'configuration.editor.otherApplicationURLs': pattern },
        { 'environments.configuration.editor.applicationURL': pattern },
        { 'environments.configuration.editor.otherApplicationURLs': pattern },
      ],
    },
    0,
    MAX_MATCHING_PROJECTS,
    { updatedAt: -1 }
  );
  const projects = candidates
    .filter((project) => findSiteApplication(project, url))
    .toSorted(
      (first, second) =>
        getMatchingDomainLength(second, url) -
        getMatchingDomainLength(first, url)
    );

  return keepReadableProjects(session, projects);
};
