import { createFileRoute } from '@tanstack/react-router';
import { parseProjectId } from '#/server/projects';
import { findScreenshot } from '#/server/screenshots';

export const Route = createFileRoute('/api/screenshots/$projectId')({
  server: {
    handlers: {
      /**
       * Serves a project's screenshot. Its URL carries a version (`?v=`) that
       * changes with each scan, so it can be cached for good.
       */
      GET: async ({ params }) => {
        const projectId = parseProjectId(params.projectId);
        const screenshot = projectId ? await findScreenshot(projectId) : null;

        if (!screenshot) return new Response('Not found', { status: 404 });

        // Copied into its own `ArrayBuffer`, which `Response` requires
        return new Response(new Uint8Array(screenshot.data.buffer), {
          headers: {
            'content-type': screenshot.contentType,
            'cache-control': 'public, max-age=31536000, immutable',
            'cross-origin-resource-policy': 'cross-origin',
          },
        });
      },
    },
  },
});
