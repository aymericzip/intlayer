import { Container } from '@intlayer/design-system/container';
import type { LucideIcon } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import {
  ProductAction,
  type ProductActionProps,
} from '~/components/ProductLanding/ProductAction';

export type ProductSectionLayoutProps = {
  Icon: LucideIcon;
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
 * Card of a product: its text beside a sample of it. The card stays opaque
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
    className="w-[min(52rem,86vw)] border-text/10 p-2.5 shadow-lg shadow-black/5"
  >
    <div className="grid min-h-168 grid-rows-[auto_1fr] gap-2.5 transition-opacity duration-300 group-data-[distance=1]/slide:opacity-50 group-data-[distance=2]/slide:opacity-25 motion-reduce:transition-none md:min-h-96 md:grid-cols-2 md:grid-rows-1">
      <div className="flex min-w-0 flex-col items-start gap-4 p-4 md:p-6">
        <p className="flex items-center gap-2 text-base text-muted-foreground">
          <Icon aria-hidden className="size-4 shrink-0 stroke-[1.5]" />
          {name}
        </p>
        <h2 className="text-2xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-[1.75rem]">
          {title}
        </h2>
        <div className="text-sm leading-relaxed text-muted-foreground md:text-[0.9375rem]">
          {description}
        </div>
        <ProductAction to={cta.href} label={cta.label} className="mt-auto">
          {cta.text}
        </ProductAction>
      </div>

      <Container
        roundedSize="3xl"
        transparency="none"
        border
        className="min-h-60 min-w-0 justify-center overflow-hidden border-text/10 bg-background p-4 md:p-6"
      >
        {visual}
      </Container>
    </div>
  </Container>
);
