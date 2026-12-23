import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { AdminGuard } from '#components/AdminReviewersPage/AdminGuard';
import { AdminReviewerDetailPage } from '#components/AdminReviewersPage/AdminReviewerDetailPage';

export const Route = createFileRoute('/{-$locale}/admin/reviewers/$reviewerId')(
  {
    component: ReviewerDetailPage,
    loader: async ({ params }) => {
      const { pageTitle } = await getIntlayer('admin-reviewers', params.locale);

      return { title: String(pageTitle) };
    },
    staleTime: Infinity,
    head: ({ loaderData }) => ({
      meta: [
        {
          title: `${loaderData?.title ?? 'Reviewer applications'} | Intlayer`,
        },
        { name: 'robots', content: 'noindex, nofollow' },
      ],
    }),
  }
);

function ReviewerDetailPage() {
  const { reviewerId } = Route.useParams();

  return (
    <AdminGuard>
      <AdminReviewerDetailPage reviewerId={reviewerId} />
    </AdminGuard>
  );
}
