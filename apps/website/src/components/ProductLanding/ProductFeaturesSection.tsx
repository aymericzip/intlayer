import type { FC, ReactNode } from 'react';
import {
  type FeatureListItem,
  FeatureList,
  ProductSection,
  SectionHeading,
} from './layout';
import { Reveal } from './motion';

type ProductFeaturesSectionProps = {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  items: FeatureListItem[];
};

/** Section heading followed by the product features, on a two-column grid. */
export const ProductFeaturesSection: FC<ProductFeaturesSectionProps> = ({
  id,
  title,
  description,
  items,
}) => (
  <ProductSection id={id}>
    <SectionHeading title={title} description={description} />
    <Reveal>
      <FeatureList items={items} />
    </Reveal>
  </ProductSection>
);
