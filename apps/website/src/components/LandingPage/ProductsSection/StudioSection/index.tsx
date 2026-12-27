import { LayoutDashboard } from '@intlayer/design-system/icons';
import { Website_Studio_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { ProductListVisual } from './ProductListVisual';

export const StudioSection: FC = () => {
  const { tag, title, description, ctaButton } = useIntlayer('studio-section');

  return (
    <ProductSectionLayout
      Icon={LayoutDashboard}
      name={tag}
      title={title}
      description={description}
      cta={{
        href: Website_Studio_Path,
        text: ctaButton.text,
        label: ctaButton.label.value,
      }}
      visual={<ProductListVisual />}
    />
  );
};
