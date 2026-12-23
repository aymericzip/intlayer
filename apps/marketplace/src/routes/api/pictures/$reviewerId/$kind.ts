import { createFileRoute } from '@tanstack/react-router';
import { findPicture } from '#/server/pictures';
import { parseObjectId } from '#/server/reviewers';
import { reviewerPictureKindSchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/pictures/$reviewerId/$kind')({
  server: {
    handlers: {
      /**
       * Serves a reviewer picture. Its URL carries a version (`?v=`) that
       * changes with each upload, so it can be cached for good.
       */
      GET: async ({ params }) => {
        const reviewerId = parseObjectId(params.reviewerId);
        const kind = reviewerPictureKindSchema.safeParse(params.kind);
        const picture =
          reviewerId && kind.success
            ? await findPicture(reviewerId, kind.data)
            : null;

        if (!picture) return new Response('Not found', { status: 404 });

        // Copied into its own `ArrayBuffer`, which `Response` requires
        return new Response(new Uint8Array(picture.data.buffer), {
          headers: {
            'content-type': picture.contentType,
            'cache-control': 'public, max-age=31536000, immutable',
            'cross-origin-resource-policy': 'cross-origin',
          },
        });
      },
    },
  },
});
