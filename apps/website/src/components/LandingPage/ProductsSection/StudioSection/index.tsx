import { Website_Studio_Path } from '@intlayer/design-system/routes';
import { DatabaseIcon } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';

export const StudioSection: FC = () => {
  const { tag, title, description, ctaButton } = useIntlayer('studio-section');

  return (
    <ProductSectionLayout
      tag={
        <span className="flex items-center gap-2">
          <DatabaseIcon className="size-3" />
          {tag}
        </span>
      }
      title={title}
      description={<p>{description}</p>}
      cta={{
        href: Website_Studio_Path,
        text: ctaButton.text,
        label: ctaButton.label.value,
      }}
    />
  );
};
