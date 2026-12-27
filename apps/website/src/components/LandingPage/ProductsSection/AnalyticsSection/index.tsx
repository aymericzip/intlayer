import { ChartColumn as ChartNoAxesColumn } from '@intlayer/design-system/icons';
import { Website_Analytics_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { AudienceVisual } from './AudienceVisual';

export const AnalyticsSection: FC = () => {
  const { tag, title, description, cta } = useIntlayer('analytics-section');

  return (
    <ProductSectionLayout
      Icon={ChartNoAxesColumn}
      name={tag}
      title={title}
      description={description}
      cta={{
        href: Website_Analytics_Path,
        text: cta,
        label: cta.value,
      }}
      visual={<AudienceVisual />}
    />
  );
};
