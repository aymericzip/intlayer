import { createFileRoute } from '@tanstack/react-router';
import {
  getPagination,
  localizedErrorResponse,
  paginatedResponse,
} from '#/server/http';
import { parseObjectId } from '#/server/reviewers';
import { findReviews, toReviewAPI } from '#/server/reviews';

export const Route = createFileRoute('/api/reviewers/$reviewerId/reviews')({
  server: {
    handlers: {
      /** Client reviews of a reviewer, newest first. */
      GET: async ({ request, params }) => {
        const reviewerId = parseObjectId(params.reviewerId);

        if (!reviewerId)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        const pagination = getPagination(new URL(request.url).searchParams);
        const { reviews, totalItems } = await findReviews(
          reviewerId,
          pagination
        );

        return paginatedResponse(reviews.map(toReviewAPI), {
          ...pagination,
          totalItems,
        });
      },
    },
  },
});
