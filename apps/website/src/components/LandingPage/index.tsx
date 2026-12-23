import { useDevice } from '@intlayer/design-system/hooks';
import {
  type FC,
  lazy,
  type PropsWithChildren,
  type ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import type { BenchmarkComparison } from '~/components/I18nBenchmark/benchmarkComparison';
import { BenchmarkComparisonTables } from '~/components/I18nBenchmark/BenchmarkComparisonTables';
import { CommonQuestionsSection } from '~/components/LandingPage/CommonQuestionsSection/CommonQuestions';
import { HeroSection } from './HeroSection';
import {
  AuditSkeleton,
  ContributorSkeleton,
  DemoSkeleton,
  FeaturesSkeleton,
  I18nBenchmarkSkeleton,
  LanguageSkeleton,
  ProductsSkeleton,
  WhyToChoseIntlayerSkeleton,
} from './LandingSkeletons';

const LanguageSection = lazy(() =>
  import('@intlayer/design-system/language-background').then((mod) => ({
    default: mod.LanguageSection,
  }))
);

const WhyToChoseIntlayerSection = lazy(() =>
  import('./WhyToChoseIntlayerSection').then((mod) => ({
    default: mod.WhyToChoseIntlayerSection,
  }))
);

const FeaturesSection = lazy(() =>
  import('./FeaturesSection').then((mod) => ({
    default: mod.FeaturesSection,
  }))
);

// You can swap the import to the new section proposition in src/components/LandingPage/NEW/RedesignedFeatures.tsx

const I18nBenchmarkSection = lazy(() =>
  import('./I18nBenchmarkSection').then((mod) => ({
    default: mod.I18nBenchmarkSection,
  }))
);

const AuditSection = lazy(() =>
  import('./AuditSection').then((mod) => ({ default: mod.AuditSection }))
);

const DemoSection = lazy(() =>
  import('./DemoSection').then((mod) => ({ default: mod.DemoSection }))
);

const ChatBotModal = lazy(() =>
  import('./ChatBotModal').then((mod) => ({ default: mod.ChatBotModal }))
);

const ContributorSection = lazy(() =>
  import('./ContributorSection').then((mod) => ({
    default: mod.ContributorSection,
  }))
);

const ProductsSection = lazy(() =>
  import('./ProductsSection/index').then((mod) => ({
    default: mod.ProductsSection,
  }))
);

type InViewSectionProps = PropsWithChildren<{
  /** Skeleton of the section, as tall as the section itself. */
  fallback: ReactNode;
  rootMargin?: string;
}>;

/**
 * Defers loading and mounting below-the-fold lazy sections until they are
 * within `rootMargin` of the viewport. This avoids chaining critical requests
 * and downloading heavy chunks (such as the benchmark section and country flags)
 * on initial navigation.
 */
const InViewSection: FC<InViewSectionProps> = ({
  children,
  fallback,
  rootMargin = '300px',
}) => {
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    if (!('IntersectionObserver' in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div
      ref={containerRef}
      // Far from the viewport, a pulse would only cost frames
      className={isInView ? undefined : '[&_.animate-pulse]:animate-none'}
    >
      {isInView ? (
        <Suspense fallback={fallback}>{children}</Suspense>
      ) : (
        fallback
      )}
    </div>
  );
};

type LandingPageProps = {
  /** Figures of the benchmark section, which only mounts once scrolled to. */
  benchmarkComparison: BenchmarkComparison | null;
};

export const LandingPage: FC<LandingPageProps> = ({ benchmarkComparison }) => {
  const content = useIntlayer('landing-page');
  const { isMobile } = useDevice();

  return (
    <>
      <div className="flex flex-col">
        <section aria-label={content.heroSection.value}>
          <HeroSection />
        </section>

        <section aria-label={content.keyFeaturesSection.value}>
          <Suspense fallback={<FeaturesSkeleton />}>
            <FeaturesSection />
          </Suspense>
        </section>

        <section aria-label={content.whyChooseIntlayerSection.value}>
          <InViewSection fallback={<WhyToChoseIntlayerSkeleton />}>
            <WhyToChoseIntlayerSection />
          </InViewSection>
        </section>

        <section aria-label={content.benchmarkSection.value}>
          <InViewSection fallback={<I18nBenchmarkSkeleton />}>
            <I18nBenchmarkSection />
          </InViewSection>
          <BenchmarkComparisonTables comparison={benchmarkComparison} />
        </section>

        <section aria-label={content.supportedLanguagesSection.value}>
          <InViewSection fallback={<LanguageSkeleton />}>
            <LanguageSection className="border-b border-neutral" />
          </InViewSection>
        </section>

        <section aria-label={content.codeAuditSection.value}>
          <InViewSection fallback={<AuditSkeleton />}>
            <AuditSection />
          </InViewSection>
        </section>

        <section aria-label={content.productsSection.value}>
          <InViewSection fallback={<ProductsSkeleton />}>
            <ProductsSection />
          </InViewSection>
        </section>

        {/* The CodeSandbox embed is unusable on narrow screens */}
        {!isMobile && (
          <section aria-label={content.liveDemoSection.value}>
            <InViewSection fallback={<DemoSkeleton />}>
              <DemoSection />
            </InViewSection>
          </section>
        )}
        <section aria-label={content.contributorsSection.value}>
          <InViewSection fallback={<ContributorSkeleton />}>
            <ContributorSection />
          </InViewSection>
        </section>
        <section aria-label={content.faqSection.value}>
          <CommonQuestionsSection />
        </section>
      </div>

      <InViewSection rootMargin="100px" fallback={null}>
        <ChatBotModal />
      </InViewSection>
    </>
  );
};
