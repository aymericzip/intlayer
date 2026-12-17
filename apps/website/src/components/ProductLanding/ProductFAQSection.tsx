import type { FC } from 'react';
import type { IntlayerNode } from 'react-intlayer';
import { CommonQuestionsSection } from '~/components/LandingPage/CommonQuestionsSection/CommonQuestions';

type ProductQuestion = {
  question: IntlayerNode<string>;
  answer: IntlayerNode<string>;
};

type ProductFAQSectionProps = {
  title: IntlayerNode<string>;
  questions: readonly ProductQuestion[];
  /** Label of the link to the product documentation, under the questions. */
  documentationLabel: IntlayerNode<string>;
  /** Path of the product documentation. */
  documentationPath: string;
};

/**
 * Frequently asked questions of a product landing page, in the shared FAQ
 * layout (with its `FAQPage` structured data), closed by a hairline.
 */
export const ProductFAQSection: FC<ProductFAQSectionProps> = ({
  title,
  questions,
  documentationLabel,
  documentationPath,
}) => (
  <div className="border-b border-neutral">
    <CommonQuestionsSection
      title={title}
      questions={questions}
      link={{
        to: documentationPath,
        label: documentationLabel,
        text: documentationLabel,
      }}
    />
  </div>
);
