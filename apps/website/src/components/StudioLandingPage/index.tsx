import { type FC, lazy, Suspense } from 'react';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';

const HeroSection = lazy(() =>
  import('./HeroSection').then((module) => ({ default: module.HeroSection }))
);

const ContentDeliverySection = lazy(() =>
  import('./ContentDeliverySection').then((module) => ({
    default: module.ContentDeliverySection,
  }))
);
const FeaturesSection = lazy(() =>
  import('./FeaturesSection').then((module) => ({
    default: module.FeaturesSection,
  }))
);
const FAQSection = lazy(() =>
  import('./FAQSection').then((module) => ({
    default: module.FAQSection,
  }))
);
const FinalCTASection = lazy(() =>
  import('./FinalCTASection').then((module) => ({
    default: module.FinalCTASection,
  }))
);
const ProductsSection = lazy(() =>
  import('~/components/LandingPage/ProductsSection').then((module) => ({
    default: module.ProductsSection,
  }))
);
const ContributorSection = lazy(() =>
  import('~/components/LandingPage/ContributorSection').then((module) => ({
    default: module.ContributorSection,
  }))
);

export const StudioLandingPage: FC = () => {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <HeroSection />

      {/* Products strip */}
      <ProductStrip />

      {/* Content Delivery Section */}
      <Suspense>
        <ContentDeliverySection />
      </Suspense>

      {/* Features Grid Section */}
      <Suspense>
        <FeaturesSection />
      </Suspense>

      {/* FAQ Section */}
      <Suspense>
        <FAQSection />
      </Suspense>

      {/* Products Section */}
      <Suspense>
        <ProductsSection />
      </Suspense>

      {/* Community Section */}
      <section>
        <Suspense>
          <ContributorSection />
        </Suspense>
      </section>

      {/* Final CTA Section */}
      <Suspense>
        <FinalCTASection />
      </Suspense>
    </div>
  );
};
