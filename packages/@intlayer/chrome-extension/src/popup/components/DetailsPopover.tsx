import { Popover } from '@intlayer/design-system/popover';
import type { ComponentChildren, FunctionComponent } from 'preact';

/**
 * Row showing its details in a popover on hover or focus, sized for the narrow
 * panel. The design-system popover clamps it to the viewport.
 */
export const DetailsPopover: FunctionComponent<{
  /** Unique id of the popover on the page. */
  identifier: string;
  /** Content of the row the popover is attached to. */
  trigger: ComponentChildren;
  children: ComponentChildren;
}> = ({ identifier, trigger, children }) => (
  <Popover identifier={identifier} className="w-full">
    <button
      type="button"
      className="w-full cursor-help rounded-lg text-start outline-none hover:bg-text/5 focus-visible:bg-text/5 focus-visible:ring-4 focus-visible:ring-text/10"
    >
      {trigger}
    </button>
    <Popover.Detail
      identifier={identifier}
      className="max-h-72 w-80 max-w-[calc(100vw-2rem)] text-start text-xs leading-relaxed"
      isScrollable
      scrollClassName="gap-2 p-4"
      isFocusable
      isOverable
    >
      {children}
    </Popover.Detail>
  </Popover>
);
