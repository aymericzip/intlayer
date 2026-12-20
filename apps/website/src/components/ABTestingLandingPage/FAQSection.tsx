import { Website_Doc_Analytics_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFAQSection } from '~/components/ProductLanding/ProductFAQSection';

export const FAQSection: FC = () => {
  const { title, questions, documentation } = useIntlayer(
    'ab-testing-landing-faq'
  );

  return (
    <ProductFAQSection
      title={title}
      questions={questions}
      documentationLabel={documentation}
      documentationPath={Website_Doc_Analytics_Path}
    />
  );
};
