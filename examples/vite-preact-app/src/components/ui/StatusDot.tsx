import type { FunctionComponent } from 'preact';
import { cn } from './cn';

/** A small colored dot: green when `isActive`, grey otherwise. */
export const StatusDot: FunctionComponent<{ isActive: boolean }> = ({
  isActive,
}) => (
  <span
    aria-hidden
    className={cn(
      'inline-block size-2 shrink-0 rounded-full',
      isActive ? 'bg-success' : 'bg-neutral/50'
    )}
  />
);
