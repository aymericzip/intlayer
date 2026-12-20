import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductStepsSection } from '~/components/ProductLanding/ProductStepsSection';
import { AB_TESTING_STEP_CODE } from './codeExamples';

export const StepsSection: FC = () => {
  const { steps } = useIntlayer('ab-testing-landing');

  return (
    <ProductStepsSection
      id="how-it-works"
      title={steps.title}
      description={steps.description}
      steps={[
        {
          key: 'declare',
          title: steps.declare.title,
          description: steps.declare.description,
          ...AB_TESTING_STEP_CODE.declare,
        },
        {
          key: 'assign',
          title: steps.assign.title,
          description: steps.assign.description,
          ...AB_TESTING_STEP_CODE.assign,
        },
        {
          key: 'track',
          title: steps.track.title,
          description: steps.track.description,
          ...AB_TESTING_STEP_CODE.track,
        },
      ]}
    />
  );
};
