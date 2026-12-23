import type { ComponentChildren, FunctionComponent } from 'preact';
import { InfoIcon } from '../ui/icons';

/** A component authors can write in Markdown content, as an MDX tag. */
export const Callout: FunctionComponent<{ children?: ComponentChildren }> = ({
  children,
}) => (
  <div className="my-3 flex gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm">
    <InfoIcon className="mt-0.5 shrink-0 text-accent" />
    <div>{children}</div>
  </div>
);
