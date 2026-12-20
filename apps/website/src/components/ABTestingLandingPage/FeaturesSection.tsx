import {
  CookieIcon,
  DatabaseIcon,
  FileDiffIcon,
  GlobeIcon,
  SigmaIcon,
  ZapIcon,
} from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFeaturesSection } from '~/components/ProductLanding/ProductFeaturesSection';

export const FeaturesSection: FC = () => {
  const { features } = useIntlayer('ab-testing-landing');
  const { items } = features;

  return (
    <ProductFeaturesSection
      title={features.title}
      description={features.description}
      items={[
        {
          key: 'variants',
          icon: <FileDiffIcon />,
          title: items.variants.title,
          description: items.variants.description,
        },
        {
          key: 'no-flicker',
          icon: <ZapIcon />,
          title: items.noFlicker.title,
          description: items.noFlicker.description,
        },
        {
          key: 'per-locale',
          icon: <GlobeIcon />,
          title: items.perLocale.title,
          description: items.perLocale.description,
        },
        {
          key: 'significance',
          icon: <SigmaIcon />,
          title: items.significance.title,
          description: items.significance.description,
        },
        {
          key: 'privacy',
          icon: <CookieIcon />,
          title: items.privacy.title,
          description: items.privacy.description,
        },
        {
          key: 'records',
          icon: <DatabaseIcon />,
          title: items.records.title,
          description: items.records.description,
        },
      ]}
    />
  );
};
