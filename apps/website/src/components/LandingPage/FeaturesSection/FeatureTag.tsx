import type { FC, PropsWithChildren } from 'react';

type FeatureTagProps = PropsWithChildren<{
  Icon: FC<{ className?: string; 'aria-hidden'?: boolean }>;
}>;

/** Name of a feature, above the title of its step. */
export const FeatureTag: FC<FeatureTagProps> = ({ Icon, children }) => (
  <span className="inline-flex items-center gap-2 rounded-full border border-neutral/50 px-3 py-1 text-sm font-medium text-foreground">
    <Icon className="size-4 shrink-0" aria-hidden />
    {children}
  </span>
);
