import { Website_Doc_CLI_Fill_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFAQSection } from '~/components/ProductLanding/ProductFAQSection';

export const FAQSection: FC = () => {
  const { title, questions, documentation } = useIntlayer(
    'translate-landing-faq'
  );

  return (
    <ProductFAQSection
      title={title}
      questions={questions}
      documentationLabel={documentation}
      documentationPath={Website_Doc_CLI_Fill_Path}
    />
  );
};
