import type { Handle, RemixNode } from 'remix/component';
import { cn } from './public/cn';

type PanelProps = {
  /** Small heading of the panel, usually the API it demonstrates. */
  title?: RemixNode;
  class?: string;
  children?: RemixNode;
};

/** A bordered sub-section of a card. */
export const Panel = (handle: Handle<PanelProps>) => () => (
  <div
    class={cn(
      'rounded-xl border border-border bg-card p-4',
      handle.props.class
    )}
  >
    {handle.props.title && (
      <div class="mb-3 text-xs font-medium text-neutral">
        {handle.props.title}
      </div>
    )}
    {handle.props.children}
  </div>
);
