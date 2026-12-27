import { Website_Doc_Markdown_Path } from '@intlayer/design-system/routes';
import { type FC, lazy, Suspense } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FrameworkProvider } from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import { PageFrame } from '~/components/ProductLanding/PageFrame';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductFinalCTA } from '~/components/ProductLanding/ProductFinalCTA';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { DocumentHero } from './DocumentHero';
import {
  BundleSizesSkeleton,
  EssaySkeleton,
  LiveSheetSkeleton,
  RowsSkeleton,
  ServerFlowSkeleton,
} from './MarkdownSkeletons';

const LiveSheet = lazy(() =>
  import('./editor/LiveSheet').then((module) => ({ default: module.LiveSheet }))
);
const Essay = lazy(() =>
  import('./essay/Essay').then((module) => ({ default: module.Essay }))
);
const ServerFlow = lazy(() =>
  import('./ServerFlow').then((module) => ({ default: module.ServerFlow }))
);
const BundleSizes = lazy(() =>
  import('./BundleSizes').then((module) => ({ default: module.BundleSizes }))
);
const MarkdownComparison = lazy(() =>
  import('./MarkdownComparison').then((module) => ({
    default: module.MarkdownComparison,
  }))
);
const FAQSection = lazy(() =>
  import('./FAQSection').then((module) => ({ default: module.FAQSection }))
);

/** Markdown page, read like a document: a sheet, an essay and its margin. */
export const MarkdownLandingPage: FC = () => {
  const { closing, readTheDocs, hero } = useIntlayer('markdown-landing');

  return (
    <div className="flex w-full flex-col">
      <DocumentHero />
      <PageFrame>
        <ProductStrip />
        <Suspense fallback={<LiveSheetSkeleton />}>
          <LiveSheet />
        </Suspense>
        <FrameworkProvider>
          <Suspense fallback={<EssaySkeleton />}>
            <Essay />
          </Suspense>
          <Suspense fallback={<ServerFlowSkeleton />}>
            <ServerFlow />
          </Suspense>
        </FrameworkProvider>
        <Suspense fallback={<BundleSizesSkeleton />}>
          <BundleSizes />
        </Suspense>
      </PageFrame>
      {/* Over the closing hairline of the frame */}
      <div className="-mt-px border-t border-neutral">
        <Suspense fallback={<RowsSkeleton rows={9} />}>
          <MarkdownComparison />
        </Suspense>
        <Suspense fallback={<RowsSkeleton rows={12} />}>
          <FAQSection />
        </Suspense>
        <ProductFinalCTA
          title={closing.title}
          description={closing.description}
          actions={
            <>
              <ProductAction
                isPrimary
                to={Website_Doc_Markdown_Path}
                signal="documentation_click"
                label={readTheDocs.value}
              >
                {readTheDocs}
              </ProductAction>
              <ProductAction
                to="#write"
                signal="try_it_click"
                label={hero.edit.value}
              >
                {hero.edit}
              </ProductAction>
            </>
          }
        />
      </div>
    </div>
  );
};
