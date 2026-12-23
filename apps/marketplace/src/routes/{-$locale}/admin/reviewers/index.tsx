import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { AdminGuard } from '#components/AdminReviewersPage/AdminGuard';
import { AdminReviewersPage } from '#components/AdminReviewersPage/AdminReviewersPage';

export const Route = createFileRoute('/{-$locale}/admin/reviewers/')({
  component: ReviewersAdminPage,
  loader: async ({ params }) => {
    const { pageTitle } = await getIntlayer('admin-reviewers', params.locale);

    return { title: String(pageTitle) };
  },
  staleTime: Infinity,
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? 'Reviewer applications'} | Intlayer` },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
});

function ReviewersAdminPage() {
  return (
    <AdminGuard>
      <AdminReviewersPage />
    </AdminGuard>
  );
}
