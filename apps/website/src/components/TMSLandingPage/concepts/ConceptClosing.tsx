import type { FC } from 'react';
import { ComparisonSection } from '../ComparisonSection';
import { FAQSection } from '../FAQSection';
import { FinalCTASection } from '../FinalCTASection';

/** Existing sections kept, in the page frame, at the end of both concepts. */
export const ConceptClosing: FC = () => (
  <div className="mx-auto w-full max-w-325">
    <ComparisonSection />
    <FAQSection />
    <FinalCTASection />
  </div>
);
