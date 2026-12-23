import { createFileRoute } from '@tanstack/react-router';
import { loadOwnedProject } from '#/server/ownedProject';
import { streamProjectScan } from '#/server/scanProject';

export const Route = createFileRoute('/api/projects/$projectId/scan')({
  server: {
    handlers: {
      /** Owner only: scans the project, streaming its progress (SSE). */
      GET: async ({ request, params }) => {
        const owned = await loadOwnedProject(request, params.projectId);

        if ('response' in owned) return owned.response;

        return streamProjectScan(request, owned.project, owned.user);
      },
    },
  },
});
