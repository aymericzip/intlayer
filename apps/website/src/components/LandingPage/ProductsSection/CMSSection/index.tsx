import { PanelsTopLeft } from '@intlayer/design-system/icons';
import { Website_CMS_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { CheckoutTextsVisual } from './CheckoutTextsVisual';

export const CMSSection: FC = () => {
  const { tag, title, description, cta } = useIntlayer('cms-section');

  return (
    <ProductSectionLayout
      Icon={PanelsTopLeft}
      name={tag}
      title={title}
      description={description}
      cta={{
        href: Website_CMS_Path,
        text: cta,
        label: cta.value,
      }}
      visual={<CheckoutTextsVisual />}
    />
  );
};
