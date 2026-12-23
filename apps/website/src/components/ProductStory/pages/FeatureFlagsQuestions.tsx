import { Website_Doc_FeatureFlags_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFAQSection } from '~/components/ProductLanding/ProductFAQSection';

/** Questions of the feature flags page, between general and practical ones. */
export const FeatureFlagsQuestions: FC = () => {
  const { title, questions, documentation } = useIntlayer(
    'feature-flags-landing-faq'
  );
  const { generalQuestions, practicalQuestions } = useIntlayer(
    'feature-flags-questions'
  );

  return (
    <ProductFAQSection
      title={title}
      questions={[...generalQuestions, ...questions, ...practicalQuestions]}
      documentationLabel={documentation}
      documentationPath={Website_Doc_FeatureFlags_Path}
    />
  );
};
