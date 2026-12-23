import { createFileRoute } from '@tanstack/react-router';
import { getApiMessage } from '#/server/apiMessages';
import {
  jsonResponse,
  localizedErrorResponse,
  requireSessionUser,
} from '#/server/http';
import {
  ALLOWED_PICTURE_TYPES,
  MAX_PICTURE_SIZE_BYTES,
  savePicture,
} from '#/server/pictures';
import {
  findReviewerOfUser,
  toReviewerAPI,
  updateReviewer,
} from '#/server/reviewers';
import { reviewerPictureKindSchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/reviewers/me/picture/$kind')({
  server: {
    handlers: {
      /**
       * Replaces the main or cover picture of the signed-in user's profile.
       * The body is the raw image; it is resized and stored as JPEG.
       */
      POST: async ({ request, params }) => {
        const kind = reviewerPictureKindSchema.safeParse(params.kind);

        if (!kind.success)
          return await localizedErrorResponse(request, 404, 'invalidPicture');

        const session = await requireSessionUser(request);

        if ('response' in session) return session.response;

        const contentType =
          request.headers.get('content-type')?.split(';')[0]?.trim() ?? '';

        if (!ALLOWED_PICTURE_TYPES.includes(contentType)) {
          return await localizedErrorResponse(
            request,
            415,
            'unsupportedPictureType'
          );
        }

        if (
          Number(request.headers.get('content-length') ?? 0) >
          MAX_PICTURE_SIZE_BYTES
        ) {
          return await localizedErrorResponse(request, 413, 'pictureTooLarge');
        }

        const reviewer = await findReviewerOfUser(session.user);

        if (!reviewer)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        const image = new Uint8Array(await request.arrayBuffer());

        // `content-length` may be absent (chunked upload): check the bytes too
        if (image.byteLength > MAX_PICTURE_SIZE_BYTES) {
          return await localizedErrorResponse(request, 413, 'pictureTooLarge');
        }

        if (image.byteLength === 0)
          return await localizedErrorResponse(request, 400, 'invalidPicture');

        const picturePath = await savePicture(
          reviewer._id,
          kind.data,
          image
        ).catch(() => null);

        if (!picturePath)
          return await localizedErrorResponse(request, 400, 'invalidPicture');

        const updated = await updateReviewer(reviewer._id, {
          [kind.data === 'main' ? 'mainPicture' : 'coverPicture']: picturePath,
        });

        if (!updated)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        return jsonResponse(toReviewerAPI(updated), {
          message: await getApiMessage(request, 'pictureUploaded'),
        });
      },
    },
  },
});
