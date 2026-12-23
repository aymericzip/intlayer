import { Website_Doc_Analytics_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFAQSection } from '~/components/ProductLanding/ProductFAQSection';

/** Questions of the analytics page, with their structured data. */
export const AnalyticsQuestions: FC = () => {
  const {
    title,
    documentation,
    generalQuestions,
    questions,
    practicalQuestions,
  } = useIntlayer('analytics-questions');

  return (
    <ProductFAQSection
      title={title}
      questions={[...generalQuestions, ...questions, ...practicalQuestions]}
      documentationLabel={documentation}
      documentationPath={Website_Doc_Analytics_Path}
    />
  );
};
