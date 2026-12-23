import { Website_Doc_CLI_Fill_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFAQSection } from '~/components/ProductLanding/ProductFAQSection';

/** Questions about AI translation, from general to practical ones. */
export const FAQSection: FC = () => {
  const { title, questions, documentation } = useIntlayer(
    'translate-landing-faq'
  );
  const { generalQuestions, practicalQuestions } = useIntlayer(
    'translate-questions'
  );

  return (
    <ProductFAQSection
      title={title}
      questions={[...generalQuestions, ...questions, ...practicalQuestions]}
      documentationLabel={documentation}
      documentationPath={Website_Doc_CLI_Fill_Path}
    />
  );
};
