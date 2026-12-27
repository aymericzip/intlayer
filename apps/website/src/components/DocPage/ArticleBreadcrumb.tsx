import {
  Breadcrumb,
  type BreadcrumbProps,
} from '@intlayer/design-system/breadcrumb';
import { ChevronRight } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

/** Breadcrumb trail shared by articles in the documentation layout. */
export const ArticleBreadcrumb: FC<BreadcrumbProps> = ({
  className,
  ...props
}) => (
  <Breadcrumb
    size="sm"
    color="text"
    separator={
      <ChevronRight aria-hidden="true" className="size-3.5 opacity-50" />
    }
    className={cn(
      'gap-x-2 gap-y-1 pt-6 leading-6 text-muted-foreground sm:gap-x-3 sm:pt-8 [&_a]:px-0 [&_a]:text-inherit [&_li:last-child]:text-foreground',
      className
    )}
    {...props}
  />
);
