import {
  FlaskConicalIcon,
  LanguagesIcon,
  LinkIcon,
  ServerIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductFeaturesSection } from '~/components/ProductLanding/ProductFeaturesSection';

export const FeaturesSection: FC = () => {
  const { features } = useIntlayer('database-landing');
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
          key: 'auto-fill',
          icon: <LanguagesIcon />,
          title: items.autoFill.title,
          description: items.autoFill.description,
        },
        {
          key: 'user-owned',
          icon: <UserRoundIcon />,
          title: items.userOwned.title,
          description: items.userOwned.description,
        },
        {
          key: 'variants',
          icon: <FlaskConicalIcon />,
          title: items.variants.title,
          description: items.variants.description,
        },
        {
          key: 'relations',
          icon: <LinkIcon />,
          title: items.relations.title,
          description: items.relations.description,
        },
        {
          key: 'hosting',
          icon: <ServerIcon />,
          title: items.hosting.title,
          description: items.hosting.description,
        },
      ]}
    />
  );
};
