import { createFileRoute } from '@tanstack/react-router';
import { getSessionUser } from '#/server/backend';
import { loadOwnedProject } from '#/server/ownedProject';
import {
  deleteProject,
  findProjectById,
  findProjectOnSameHost,
  type ProjectUpdate,
  parseProjectId,
  toShowcaseProject,
  updateProject,
} from '#/server/projects';
import { parseJsonBody, updateProjectSchema } from '#/server/requestSchemas';
import {
  errorResponse,
  jsonResponse,
  notFoundResponse,
} from '#/server/responses';
import { deleteScreenshot } from '#/server/screenshots';

export const Route = createFileRoute('/api/projects/$projectId/')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const projectId = parseProjectId(params.projectId);
        const [project, user] = await Promise.all([
          projectId ? findProjectById(projectId) : null,
          getSessionUser(request),
        ]);

        if (!project) return notFoundResponse();

        return jsonResponse(toShowcaseProject(project, user?.id));
      },

      /** Owner only: edits the project's details. */
      PATCH: async ({ request, params }) => {
        const owned = await loadOwnedProject(request, params.projectId);

        if ('response' in owned) return owned.response;

        const body = await parseJsonBody(request, updateProjectSchema);

        if (!body.success) return errorResponse(400, body.message);

        const { name, url, githubUrl, tagline, useCases } = body.data;

        if (url !== undefined && url !== owned.project.websiteUrl) {
          const sameHostProject = await findProjectOnSameHost(url);

          if (
            sameHostProject &&
            !sameHostProject._id.equals(owned.project._id)
          ) {
            return errorResponse(
              409,
              `A project with the URL ${url} is already in the showcase`
            );
          }
        }

        const update: ProjectUpdate = {
          ...(name !== undefined && { title: name }),
          ...(url !== undefined && { websiteUrl: url }),
          ...(githubUrl !== undefined && { githubUrl }),
          ...(tagline !== undefined && { description: tagline }),
          ...(useCases !== undefined && { tags: useCases }),
        };

        const updated = await updateProject(owned.project._id, update);

        if (!updated) return notFoundResponse();

        return jsonResponse(toShowcaseProject(updated, owned.user.id));
      },

      /** Owner only: removes the project and its screenshot. */
      DELETE: async ({ request, params }) => {
        const owned = await loadOwnedProject(request, params.projectId);

        if ('response' in owned) return owned.response;

        await Promise.all([
          deleteProject(owned.project._id),
          deleteScreenshot(owned.project._id),
        ]);

        return jsonResponse({ success: true });
      },
    },
  },
});
