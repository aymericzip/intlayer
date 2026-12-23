import { Website_Studio_Path } from '@intlayer/design-system/routes';
import { DatabaseIcon } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { AudienceVisual } from './AudienceVisual';

export const StudioSection: FC = () => {
  const { tag, title, description, ctaButton } = useIntlayer('studio-section');

  return (
    <ProductSectionLayout
      Icon={DatabaseIcon}
      name={tag}
      title={title}
      description={description}
      cta={{
        href: Website_Studio_Path,
        text: ctaButton.text,
        label: ctaButton.label.value,
      }}
      visual={<AudienceVisual />}
    />
  );
};
