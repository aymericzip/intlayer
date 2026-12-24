import { createFileRoute, notFound } from '@tanstack/react-router';
import { getIntlayer, locales } from 'intlayer';
import { getIsReviewerVisible } from '#/serverFunctions/reviewer';
import { NotFoundComponent } from '#components/NotFoundComponent';
import { ReviewerProfilePage } from '#components/ReviewerProfilePage';
import { getOgImageUrl } from '#utils/ogImage';

const localeSegments = new Set<string>(
  locales.map((locale) => String(locale).toLowerCase())
);

export const Route = createFileRoute('/{-$locale}/$reviewerId')({
  params: {
    /**
     * Skip this route when the segment is a locale (e.g. `/fr` reached by the
     * locale switcher), so the `{-$locale}` index route matches instead.
     */
    parse: (params) =>
      localeSegments.has(params.reviewerId.toLowerCase()) ? false : params,
  },
  component: ReviewerPage,
  notFoundComponent: NotFoundComponent,
  loader: async ({ params }) => {
    const { locale, reviewerId } = params;

    // Any unknown single segment (`/foo`) matches this route: answer 404. An
    // unreachable database says nothing about the profile: the page retries.
    const isVisible = await getIsReviewerVisible({
      data: { reviewerId },
    }).catch(() => true);
    if (!isVisible) throw notFound();

    const content = await getIntlayer('reviewer-profile-page', locale);

    return {
      title: content.title,
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    // No data for a profile that is not found: it must not be indexed.
    if (!loaderData) {
      return { meta: [{ name: 'robots', content: 'noindex, nofollow' }] };
    }

    const title = `${loaderData.title} | Intlayer`;
    const ogImage = getOgImageUrl({
      title,
      locale: params.locale,
    });

    return {
      title,
      meta: [
        { name: 'robots', content: 'index, follow' },
        { property: 'og:title', content: title },
        { property: 'og:image', content: ogImage },
        { name: 'twitter:title', content: title },
        { name: 'twitter:image', content: ogImage },
      ],
    };
  },
});

function ReviewerPage() {
  const { reviewerId } = Route.useParams();
  return <ReviewerProfilePage reviewerId={reviewerId} />;
}
