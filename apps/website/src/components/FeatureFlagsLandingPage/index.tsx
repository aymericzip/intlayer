import { type FC, lazy, Suspense } from 'react';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { HeroSection } from './HeroSection';

const StepsSection = lazy(() =>
  import('./StepsSection').then((module) => ({
    default: module.StepsSection,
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

export const FeatureFlagsLandingPage: FC = () => (
  <div className="flex flex-col">
    {/* Hero, with the flags page and the app side by side */}
    <HeroSection />

    {/* Products strip */}
    <ProductStrip />

    {/* Declare, read, switch */}
    <Suspense>
      <StepsSection />
    </Suspense>

    {/* Features */}
    <Suspense>
      <FeaturesSection />
    </Suspense>

    {/* FAQ */}
    <Suspense>
      <FAQSection />
    </Suspense>

    {/* Products */}
    <Suspense>
      <ProductsSection />
    </Suspense>

    {/* Community */}
    <section>
      <Suspense>
        <ContributorSection />
      </Suspense>
    </section>

    {/* Final CTA */}
    <Suspense>
      <FinalCTASection />
    </Suspense>
  </div>
);
