import { Website_Doc_IntlayerStudio_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFAQSection } from '~/components/ProductLanding/ProductFAQSection';

/** Questions of the CMS page, between general and practical ones. */
export const CMSQuestions: FC = () => {
  const { title, questions, documentation } = useIntlayer('studio-landing-faq');
  const { generalQuestions, practicalQuestions } = useIntlayer('cms-questions');

  return (
    <ProductFAQSection
      title={title}
      questions={[...generalQuestions, ...questions, ...practicalQuestions]}
      documentationLabel={documentation}
      documentationPath={Website_Doc_IntlayerStudio_Path}
    />
  );
};
