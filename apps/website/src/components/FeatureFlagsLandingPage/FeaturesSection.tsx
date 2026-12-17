import {
  FileJsonIcon,
  LayersIcon,
  RefreshCwOffIcon,
  ServerIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
} from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFeaturesSection } from '~/components/ProductLanding/ProductFeaturesSection';

export const FeaturesSection: FC = () => {
  const { features } = useIntlayer('feature-flags-landing');
  const { items } = features;

  return (
    <ProductFeaturesSection
      title={features.title}
      description={features.description}
      items={[
        {
          key: 'typed',
          icon: <ShieldCheckIcon />,
          title: items.typed.title,
          description: items.typed.description,
        },
        {
          key: 'live',
          icon: <RefreshCwOffIcon />,
          title: items.live.title,
          description: items.live.description,
        },
        {
          key: 'offline',
          icon: <FileJsonIcon />,
          title: items.offline.title,
          description: items.offline.description,
        },
        {
          key: 'environments',
          icon: <LayersIcon />,
          title: items.environments.title,
          description: items.environments.description,
        },
        {
          key: 'safety',
          icon: <ShieldAlertIcon />,
          title: items.safety.title,
          description: items.safety.description,
        },
        {
          key: 'server',
          icon: <ServerIcon />,
          title: items.server.title,
          description: items.server.description,
        },
      ]}
    />
  );
};
