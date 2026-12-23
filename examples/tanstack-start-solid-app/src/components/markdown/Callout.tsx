import type { JSX } from '@solidjs/web';
import { type Component } from 'solid-js';
import { InfoIcon } from '../ui/icons';

/** A component authors can write in Markdown content, as an MDX tag. */
export const Callout: Component<{ children?: JSX.Element }> = (props) => (
  <div class="my-3 flex gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm">
    <InfoIcon class="mt-0.5 shrink-0 text-accent" />
    <div>{props.children}</div>
  </div>
);
