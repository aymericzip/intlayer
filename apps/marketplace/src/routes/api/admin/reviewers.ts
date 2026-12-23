import { createFileRoute } from '@tanstack/react-router';
import {
  getPagination,
  paginatedResponse,
  requireAdminUser,
} from '#/server/http';
import { findReviewersForAdmin, toReviewerAPI } from '#/server/reviewers';
import { reviewerStatusSchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/admin/reviewers')({
  server: {
    handlers: {
      /** Every profile, by status, newest first (admins only). */
      GET: async ({ request }) => {
        const session = await requireAdminUser(request);

        if ('response' in session) return session.response;

        const { searchParams } = new URL(request.url);
        const status = reviewerStatusSchema.safeParse(
          searchParams.get('status')
        );
        const pagination = getPagination(searchParams);
        const { reviewers, totalItems } = await findReviewersForAdmin(
          status.success ? status.data : undefined,
          pagination
        );

        return paginatedResponse(reviewers.map(toReviewerAPI), {
          ...pagination,
          totalItems,
        });
      },
    },
  },
});
