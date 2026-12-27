import { Globe as GlobeIcon } from '@intlayer/design-system/icons';
import { Website_TMS_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { TranslationsVisual } from './TranslationsVisual';

export const TMSSection: FC = () => {
  const { heroTag, heroTitle, heroSubtitle, primaryCta } =
    useIntlayer('tms-section');

  return (
    <ProductSectionLayout
      Icon={GlobeIcon}
      name={heroTag}
      title={heroTitle}
      description={heroSubtitle}
      cta={{
        href: Website_TMS_Path,
        text: primaryCta,
        label: primaryCta.value,
      }}
      visual={<TranslationsVisual />}
    />
  );
};
