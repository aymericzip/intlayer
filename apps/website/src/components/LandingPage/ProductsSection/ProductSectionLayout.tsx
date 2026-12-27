import { Container } from '@intlayer/design-system/container';
import type { IconComponent } from '@intlayer/design-system/icons';
import type { FC, ReactNode } from 'react';
import {
  ProductAction,
  type ProductActionProps,
} from '~/components/ProductLanding/ProductAction';

export type ProductSectionLayoutProps = {
  Icon: IconComponent;
  /** Name of the product, above the title. */
  name: ReactNode;
  title: ReactNode;
  description: ReactNode;
  cta: {
    href: ProductActionProps['to'];
    text: ReactNode;
    label: string;
  };
  /** Working sample of the product. */
  visual: ReactNode;
};

/**
 * Card of a product: its text beside a sample of it, or above it on phones,
 * where every card has the same height. The card stays opaque
 * behind the others, only its content fades.
 */
export const ProductSectionLayout: FC<ProductSectionLayoutProps> = ({
  Icon,
  name,
  title,
  description,
  cta,
  visual,
}) => (
  <Container
    roundedSize="4xl"
    transparency="none"
    border
    className="w-[min(52rem,90vw)] border-text/10 p-2.5 shadow-lg shadow-black/5"
  >
    <div className="grid grid-rows-[auto_1fr] gap-2.5 transition-opacity duration-300 group-data-[distance=1]/slide:opacity-50 group-data-[distance=2]/slide:opacity-25 motion-reduce:transition-none max-md:h-148 md:min-h-96 md:grid-cols-2 md:grid-rows-1">
      <div className="flex min-w-0 flex-col items-start gap-3 p-3 md:gap-4 md:p-6">
        <p className="flex items-center gap-2 text-base text-muted-foreground">
          <Icon aria-hidden className="size-4 shrink-0 stroke-[1.5]" />
          {name}
        </p>
        <h2 className="text-2xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-[1.75rem]">
          {title}
        </h2>
        <div className="text-sm leading-relaxed text-muted-foreground max-md:line-clamp-4 md:text-[0.9375rem]">
          {description}
        </div>
        <ProductAction
          to={cta.href}
          signal="product_page_click"
          label={cta.label}
          className="mt-auto"
        >
          {cta.text}
        </ProductAction>
      </div>

      <Container
        roundedSize="3xl"
        transparency="none"
        border
        className="min-w-0 justify-center overflow-hidden border-text/10 bg-background p-4 max-md:min-h-0 md:min-h-60 md:p-6"
      >
        {visual}
      </Container>
    </div>
  </Container>
);
