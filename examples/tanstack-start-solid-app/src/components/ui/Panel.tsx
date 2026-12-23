import type { JSX } from '@solidjs/web';
import { children, type Component } from 'solid-js';
import { cn } from './cn';

type PanelProps = {
  /** Small heading of the panel, usually the API it demonstrates. */
  title?: JSX.Element;
  class?: string;
  children: JSX.Element;
};

/** A bordered sub-section of a card. */
export const Panel: Component<PanelProps> = (props) => {
  // Read once: each read of a JSX prop builds its elements again, which
  // shifts the hydration keys between the server and the browser
  const title = children(() => props.title);

  return (
    <div class={cn('rounded-xl border border-border bg-card p-4', props.class)}>
      {title() && (
        <div class="mb-3 text-xs font-medium text-neutral">{title()}</div>
      )}
      {props.children}
    </div>
  );
};
