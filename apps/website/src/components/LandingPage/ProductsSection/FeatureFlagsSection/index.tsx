import { ToggleRight as ToggleRightIcon } from '@intlayer/design-system/icons';
import { Website_FeatureFlags_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { FlagsVisual } from './FlagsVisual';

export const FeatureFlagsSection: FC = () => {
  const { tag, title, description, ctaButton } = useIntlayer(
    'feature-flags-section'
  );

  return (
    <ProductSectionLayout
      Icon={ToggleRightIcon}
      name={tag}
      title={title}
      description={description}
      cta={{
        href: Website_FeatureFlags_Path,
        text: ctaButton.text,
        label: ctaButton.label.value,
      }}
      visual={<FlagsVisual />}
    />
  );
};
