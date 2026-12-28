import { SquareBand } from '@components/Pattern';
import { cn } from '@utils/cn';
import type { ComponentProps, FC } from 'react';

type PageTitleProps = ComponentProps<'h1'> & {
  /** `div` for a page shown inside another one, which has its own `h1`. */
  as?: 'h1' | 'div';
};

/** Title of a Studio page, on the mosaic of squares of the brand. */
export const PageTitle: FC<PageTitleProps> = ({
  as: Element = 'h1',
  className,
  children,
  ...props
}) => (
  <Element
    className={cn(
      'sticky top-0 z-30 overflow-hidden border-b border-neutral/20 bg-background p-6 ps-4 text-3xl md:ps-10',
      className
    )}
    {...(props as ComponentProps<'div'>)}
  >
    <SquareBand />
    <span className="relative z-10">{children}</span>
  </Element>
);
