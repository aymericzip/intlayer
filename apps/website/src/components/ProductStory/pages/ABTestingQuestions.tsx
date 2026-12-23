import { Website_Doc_ABTesting_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFAQSection } from '~/components/ProductLanding/ProductFAQSection';

/** Questions of the A/B testing page, between general and practical ones. */
export const ABTestingQuestions: FC = () => {
  const { title, questions, documentation } = useIntlayer(
    'ab-testing-landing-faq'
  );
  const { generalQuestions, practicalQuestions } = useIntlayer(
    'ab-testing-questions'
  );

  return (
    <ProductFAQSection
      title={title}
      questions={[...generalQuestions, ...questions, ...practicalQuestions]}
      documentationLabel={documentation}
      documentationPath={Website_Doc_ABTesting_Path}
    />
  );
};
