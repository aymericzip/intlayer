import { createFileRoute, notFound } from '@tanstack/react-router';
import { type ComponentType, lazy, Suspense } from 'react';
import { PageLayout } from '~/layouts/PageLayout';

/** Proposed product pages, kept out of the sitemap until they are approved. */
const PAGES: Record<string, ComponentType> = {
  tms: lazy(() =>
    import('~/components/ProductStory/pages/TMSStory').then((module) => ({
      default: module.TMSStory,
    }))
  ),
  cms: lazy(() =>
    import('~/components/ProductStory/pages/CMSStory').then((module) => ({
      default: module.CMSStory,
    }))
  ),
  'feature-flags': lazy(() =>
    import('~/components/ProductStory/pages/FeatureFlagsStory').then(
      (module) => ({ default: module.FeatureFlagsStory })
    )
  ),
  'ab-testing': lazy(() =>
    import('~/components/ProductStory/pages/ABTestingStory').then((module) => ({
      default: module.ABTestingStory,
    }))
  ),
};

export const Route = createFileRoute('/{-$locale}/landing-preview/$page')({
  beforeLoad: ({ params }) => {
    if (!Object.hasOwn(PAGES, params.page)) throw notFound();
  },
  head: () => ({
    meta: [
      { title: 'Landing page preview | Intlayer' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: LandingPreviewPage,
});

function LandingPreviewPage() {
  const { page } = Route.useParams();
  const Page = PAGES[page];

  return (
    <PageLayout>
      <Suspense>
        <Page />
      </Suspense>
    </PageLayout>
  );
}
