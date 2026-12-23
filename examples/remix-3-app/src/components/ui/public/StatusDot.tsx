import type { Handle } from 'remix/component';
import { cn } from './cn';

/** A small colored dot: green when `isActive`, grey otherwise. */
export const StatusDot = (handle: Handle<{ isActive: boolean }>) => () => (
  <span
    aria-hidden="true"
    class={cn(
      'inline-block size-2 shrink-0 rounded-full',
      handle.props.isActive ? 'bg-success' : 'bg-neutral/50'
    )}
  />
);
