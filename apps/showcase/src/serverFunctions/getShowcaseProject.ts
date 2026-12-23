import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import type { ShowcaseProject } from '#/utils/projectActions/types';

/**
 * Loads a project for its page, read straight from the showcase database
 * when server-rendered and through this function when navigating.
 *
 * @returns The project, or `null` when it does not exist.
 */
export const getShowcaseProject = createServerFn()
  .validator((projectId: string) => projectId)
  .handler(async ({ data: projectId }): Promise<ShowcaseProject | null> => {
    const [{ findProjectById, parseProjectId, toShowcaseProject }, backend] =
      await Promise.all([
        import('#/server/projects'),
        import('#/server/backend'),
      ]);

    const parsedProjectId = parseProjectId(projectId);

    if (!parsedProjectId) return null;

    const [project, user] = await Promise.all([
      findProjectById(parsedProjectId),
      backend.getSessionUser(getRequest()),
    ]);

    return project ? toShowcaseProject(project, user?.id) : null;
  });
