import { Website_Doc_Database_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFAQSection } from '~/components/ProductLanding/ProductFAQSection';

/** Questions of the database page, between general and practical ones. */
export const DatabaseQuestions: FC = () => {
  const { title, questions, documentation } = useIntlayer(
    'database-landing-faq'
  );
  const { generalQuestions, practicalQuestions } =
    useIntlayer('database-questions');

  return (
    <ProductFAQSection
      title={title}
      questions={[...generalQuestions, ...questions, ...practicalQuestions]}
      documentationLabel={documentation}
      documentationPath={Website_Doc_Database_Path}
    />
  );
};
