import { FlaskConical as TestTubeIcon } from '@intlayer/design-system/icons';
import { Website_ABTesting_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { ExperimentVisual } from './ExperimentVisual';

export const AIABTestingSection: FC = () => {
  const { betaTag, title, description, ctaButton } = useIntlayer(
    'ai-ab-testing-section'
  );

  return (
    <ProductSectionLayout
      Icon={TestTubeIcon}
      name={betaTag}
      title={title}
      description={description}
      cta={{
        href: Website_ABTesting_Path,
        text: ctaButton.text,
        label: ctaButton.label.value,
      }}
      visual={<ExperimentVisual />}
    />
  );
};
