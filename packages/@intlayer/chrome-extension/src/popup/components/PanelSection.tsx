import { cn } from '@intlayer/design-system/utils';
import type { ComponentChildren, FunctionComponent } from 'preact';

/** Titled part of the side panel, separated from the previous one by a line. */
export const PanelSection: FunctionComponent<{
  title: ComponentChildren;
  className?: string;
  children: ComponentChildren;
}> = ({ title, className, children }) => (
  <section
    className={cn(
      'flex min-w-0 flex-col gap-4 border-t border-text/10 px-4 py-6',
      className
    )}
  >
    <h2 className="m-0 text-base leading-tight font-medium text-text">
      {title}
    </h2>
    {children}
  </section>
);
