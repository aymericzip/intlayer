import { Database as DatabaseIcon } from '@intlayer/design-system/icons';
import { Website_Database_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { RecordsVisual } from './RecordsVisual';

export const DatabaseSection: FC = () => {
  const { tag, title, description, cta } = useIntlayer('database-section');

  return (
    <ProductSectionLayout
      Icon={DatabaseIcon}
      name={tag}
      title={title}
      description={description}
      cta={{
        href: Website_Database_Path,
        text: cta,
        label: cta.value,
      }}
      visual={<RecordsVisual />}
    />
  );
};
