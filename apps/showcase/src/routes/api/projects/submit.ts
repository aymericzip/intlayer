import { createFileRoute } from '@tanstack/react-router';
import { getSessionUser } from '#/server/backend';
import { notifySubmission } from '#/server/notifySubmission';
import {
  createProject,
  findProjectOnSameHost,
  toShowcaseProject,
} from '#/server/projects';
import { parseJsonBody, submitProjectSchema } from '#/server/requestSchemas';
import {
  errorResponse,
  jsonResponse,
  unauthenticatedResponse,
} from '#/server/responses';

/** Google's favicon service, for the project's logo. */
const getFaviconUrl = (websiteUrl: string): string =>
  `https://www.google.com/s2/favicons?domain=${new URL(websiteUrl).hostname}`;

export const Route = createFileRoute('/api/projects/submit')({
  server: {
    handlers: {
      /**
       * Saves a project, waiting for its scan: the client starts the scan
       * right after, and its description comes from the scanned page.
       */
      POST: async ({ request }) => {
        const user = await getSessionUser(request);

        if (!user) return unauthenticatedResponse();

        const body = await parseJsonBody(request, submitProjectSchema);

        if (!body.success) return errorResponse(400, body.message);

        const { name, url, githubUrl, useCases } = body.data;

        if (await findProjectOnSameHost(url)) {
          return errorResponse(
            409,
            `A project with the URL ${url} is already in the showcase`
          );
        }

        const project = await createProject({
          title: name,
          websiteUrl: url,
          githubUrl,
          logoUrl: getFaviconUrl(url),
          tags: useCases ?? [],
          owner: user.id,
        });

        // Tell the team without delaying the answer
        void notifySubmission(project, user).catch((error: unknown) =>
          console.error('Failed to send the submission e-mail:', error)
        );

        return jsonResponse(toShowcaseProject(project, user.id));
      },
    },
  },
});
