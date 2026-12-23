import { createFileRoute } from '@tanstack/react-router';
import { getSessionUser } from '#/server/backend';
import {
  findOtherProjects,
  parseProjectId,
  toShowcaseProject,
} from '#/server/projects';
import { errorResponse, jsonResponse } from '#/server/responses';

const DEFAULT_LIMIT = 4;
const MAX_LIMIT = 24;

export const Route = createFileRoute('/api/projects/others')({
  server: {
    handlers: {
      /** Other projects, for the "more projects" section of a project page. */
      GET: async ({ request }) => {
        const { searchParams } = new URL(request.url);
        const excludedProjectId = parseProjectId(
          searchParams.get('excludeId') ?? ''
        );

        if (!excludedProjectId) {
          return errorResponse(400, 'excludeId must be a project id');
        }

        const limit = Math.min(
          Number.parseInt(searchParams.get('limit') ?? '', 10) || DEFAULT_LIMIT,
          MAX_LIMIT
        );

        const [projects, user] = await Promise.all([
          findOtherProjects(excludedProjectId, limit),
          getSessionUser(request),
        ]);

        return jsonResponse(
          projects.map((project) => toShowcaseProject(project, user?.id))
        );
      },
    },
  },
});
