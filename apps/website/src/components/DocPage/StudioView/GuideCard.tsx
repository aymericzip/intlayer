import { Container } from '@intlayer/design-system/container';
import { cn } from '@intlayer/design-system/utils';
import type { FC, PropsWithChildren, ReactNode } from 'react';

type GuideCardProps = PropsWithChildren<{
  title?: ReactNode;
  description?: ReactNode;
  /** Shown at the end of the title line. */
  aside?: ReactNode;
  isDangerous?: boolean;
  className?: string;
}>;

/** Panel of a settings page. */
export const GuideCard: FC<GuideCardProps> = ({
  title,
  description,
  aside,
  isDangerous = false,
  className,
  children,
}) => (
  <Container
    roundedSize="xl"
    border
    className={cn(
      'gap-3 p-4',
      isDangerous ? 'border-error/40' : 'border-neutral/20',
      className
    )}
  >
    {title && (
      <div className="flex items-center justify-between gap-3">
        <span className={cn('font-medium', isDangerous && 'text-error')}>
          {title}
        </span>
        {aside}
      </div>
    )}
    {description && (
      <span className="text-xs leading-relaxed text-muted-foreground">
        {description}
      </span>
    )}
    {children}
  </Container>
);

/** Small rounded label. */
export const GuideBadge: FC<PropsWithChildren> = ({ children }) => (
  <span className="shrink-0 rounded-full bg-text/8 px-2.5 py-0.5 text-xs text-muted-foreground">
    {children}
  </span>
);
