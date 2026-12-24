import { cn } from '@intlayer/design-system/utils';
import {
  createContext,
  type FC,
  type PropsWithChildren,
  useContext,
} from 'react';
import type { Highlight } from './studioPages';

/** Control the guide talks about. */
export const HighlightContext = createContext<Highlight | undefined>(undefined);

type HighlightedProps = PropsWithChildren<{
  id: Highlight;
  className?: string;
}>;

/** Outlines a control when the guide points at it. */
export const Highlighted: FC<HighlightedProps> = ({
  id,
  className,
  children,
}) => {
  const isActive = useContext(HighlightContext) === id;

  return (
    <div
      data-highlighted={isActive || undefined}
      className={cn(
        'rounded-xl',
        isActive && 'outline-2 outline-offset-3 outline-warning',
        className
      )}
    >
      {children}
    </div>
  );
};
