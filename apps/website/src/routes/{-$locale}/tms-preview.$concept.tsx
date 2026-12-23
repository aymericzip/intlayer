import { createFileRoute, notFound } from '@tanstack/react-router';
import { type ComponentType, lazy, Suspense } from 'react';
import { PageLayout } from '~/layouts/PageLayout';

/** Design proposals for `/tms`, kept out of the sitemap until one is picked. */
const CONCEPTS: Record<string, ComponentType> = {
  layers: lazy(() =>
    import('~/components/TMSLandingPage/concepts/LayersConcept').then(
      (module) => ({ default: module.LayersConcept })
    )
  ),
  strings: lazy(() =>
    import('~/components/TMSLandingPage/concepts/StringsConcept').then(
      (module) => ({ default: module.StringsConcept })
    )
  ),
};

export const Route = createFileRoute('/{-$locale}/tms-preview/$concept')({
  beforeLoad: ({ params }) => {
    if (!Object.hasOwn(CONCEPTS, params.concept)) throw notFound();
  },
  head: () => ({
    meta: [
      { title: 'TMS preview | Intlayer' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: TMSPreviewPage,
});

function TMSPreviewPage() {
  const { concept } = Route.useParams();
  const Concept = CONCEPTS[concept];

  return (
    <PageLayout>
      <Suspense>
        <Concept />
      </Suspense>
    </PageLayout>
  );
}
