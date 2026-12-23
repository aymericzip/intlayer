import { getSessionUser } from './backend';
import { findProjectById, parseProjectId } from './projects';
import {
  forbiddenResponse,
  notFoundResponse,
  unauthenticatedResponse,
} from './responses';
import type { ProjectDocument, SessionUser } from './types';

/**
 * Loads a project the signed-in user owns, for the owner-only routes.
 *
 * @returns The project and its owner, or the error response to send.
 */
export const loadOwnedProject = async (
  request: Request,
  projectIdParameter: string
): Promise<
  { project: ProjectDocument; user: SessionUser } | { response: Response }
> => {
  const user = await getSessionUser(request);

  if (!user) return { response: unauthenticatedResponse() };

  const projectId = parseProjectId(projectIdParameter);
  const project = projectId ? await findProjectById(projectId) : null;

  if (!project) return { response: notFoundResponse() };

  if (project.owner !== user.id) return { response: forbiddenResponse() };

  return { project, user };
};
