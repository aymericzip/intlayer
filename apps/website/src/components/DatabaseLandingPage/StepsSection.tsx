import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductStepsSection } from '~/components/ProductLanding/ProductStepsSection';
import { DATABASE_STEP_CODE } from './codeExamples';

export const StepsSection: FC = () => {
  const { steps } = useIntlayer('database-landing');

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
          ...DATABASE_STEP_CODE.declare,
        },
        {
          key: 'write',
          title: steps.write.title,
          description: steps.write.description,
          ...DATABASE_STEP_CODE.write,
        },
        {
          key: 'read',
          title: steps.read.title,
          description: steps.read.description,
          ...DATABASE_STEP_CODE.read,
        },
      ]}
    />
  );
};
