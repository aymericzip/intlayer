import { type Component } from 'solid-js';
import { cn } from './cn';

/** A small colored dot: green when `isActive`, grey otherwise. */
export const StatusDot: Component<{ isActive: boolean }> = (props) => (
  <span
    aria-hidden="true"
    class={cn(
      'inline-block size-2 shrink-0 rounded-full',
      props.isActive ? 'bg-success' : 'bg-neutral/50'
    )}
  />
);
