import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { Link, type LinkProps } from '~/components/Link/Link';
import { MagneticLink } from '~/components/Link/MagneticLink';
import { handleSectionLinkClick } from './scrollToSection';

export type ProductActionProps = Omit<
  LinkProps,
  'variant' | 'color' | 'size' | 'roundedSize' | 'ref'
> & {
  /** Filled and magnetic button for the main action, outlined otherwise. */
  isPrimary?: boolean;
  /** Goal tracked on click. */
  signal: string;
};

const isSectionLink = (to: LinkProps['to']): boolean =>
  typeof to === 'string' && to.startsWith('#');

/** Pill action button shared by the product landing pages, never wrapping. */
export const ProductAction: FC<ProductActionProps> = ({
  isPrimary = false,
  className,
  ...linkProps
}) => {
  const ActionLink = isPrimary ? MagneticLink : Link;

  return (
    <ActionLink
      onClick={isSectionLink(linkProps.to) ? handleSectionLinkClick : undefined}
      {...linkProps}
      variant={isPrimary ? 'button' : 'button-outlined'}
      color="text"
      size="lg"
      roundedSize="full"
      className={cn('px-6 text-base whitespace-nowrap', className)}
    />
  );
};
