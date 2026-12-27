import { ArrowLeft, ArrowRight, RotateCw } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC, PropsWithChildren } from 'react';

type BrowserFrameProps = PropsWithChildren<{
  url: string;
  className?: string;
}>;

/** Browser window around a page of the sample shop. */
export const BrowserFrame: FC<BrowserFrameProps> = ({
  url,
  className,
  children,
}) => (
  <div
    className={cn(
      'relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-neutral/20',
      className
    )}
  >
    <div className="flex h-10 shrink-0 items-center gap-3 border-b border-neutral/20 bg-card px-3 text-muted-foreground">
      <ArrowLeft className="size-3.5 rtl:rotate-180" />
      <ArrowRight className="size-3.5 opacity-40 rtl:rotate-180" />
      <span
        dir="ltr"
        className="flex h-6 min-w-0 flex-1 items-center rounded-lg bg-neutral/10 px-3 text-xs"
      >
        <span className="truncate">{url}</span>
      </span>
      <RotateCw className="size-3.5" />
    </div>
    {children}
  </div>
);
