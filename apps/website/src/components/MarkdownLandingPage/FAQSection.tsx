import { Website_Doc_Markdown_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFAQSection } from '~/components/ProductLanding/ProductFAQSection';

/** Questions of the Markdown page, between general and practical ones. */
export const FAQSection: FC = () => {
  const { title, questions, documentation } = useIntlayer(
    'markdown-landing-faq'
  );
  const { generalQuestions, practicalQuestions } = useIntlayer(
    'markdown-landing-questions'
  );

  return (
    <ProductFAQSection
      title={title}
      questions={[...generalQuestions, ...questions, ...practicalQuestions]}
      documentationLabel={documentation}
      documentationPath={Website_Doc_Markdown_Path}
    />
  );
};
