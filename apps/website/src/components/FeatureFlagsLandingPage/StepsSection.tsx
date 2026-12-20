import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductStepsSection } from '~/components/ProductLanding/ProductStepsSection';
import { FEATURE_FLAGS_STEP_CODE } from './codeExamples';

export const StepsSection: FC = () => {
  const { steps } = useIntlayer('feature-flags-landing');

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
          ...FEATURE_FLAGS_STEP_CODE.declare,
        },
        {
          key: 'read',
          title: steps.read.title,
          description: steps.read.description,
          ...FEATURE_FLAGS_STEP_CODE.read,
        },
        {
          key: 'switch',
          title: steps.switch.title,
          description: steps.switch.description,
          ...FEATURE_FLAGS_STEP_CODE.switch,
        },
      ]}
    />
  );
};
