import { Table, Tr, type TableProps } from '@intlayer/design-system/table';
import { cn } from '@intlayer/design-system/utils';
import type { ComponentProps } from 'react';

/** Keep the same row rhythm and quiet separators across the database views. */
export const DatabaseTable = ({ className, ...props }: TableProps) => (
  <Table
    className={cn(
      'overflow-visible text-base [&_td]:rounded-none! [&_td]:border-x-0 [&_td]:border-t-0 [&_td]:border-neutral/15 [&_td]:px-3 [&_td]:py-3 [&_th]:rounded-none!',
      '[&_th]:border-x-0 [&_th]:border-t-0 [&_th]:border-neutral/20 [&_th]:bg-transparent [&_th]:px-3 [&_th]:py-3 [&_th]:text-start [&_th]:text-sm [&_th]:font-medium [&_th]:whitespace-nowrap [&_th]:text-text/65',
      className
    )}
    {...props}
  />
);

/** Follow the row's primary link while keeping nested controls independent. */
export const DatabaseRow = ({ className, ...props }: ComponentProps<'tr'>) => (
  <Tr
    {...props}
    className={cn('cursor-pointer focus-within:bg-neutral/10', className)}
    onClick={(event) => {
      if (
        event.defaultPrevented ||
        !(event.target instanceof Element) ||
        event.target.closest(
          'a, button, input, select, textarea, label, [data-selection-cell]'
        ) ||
        window.getSelection()?.isCollapsed === false
      )
        return;
      event.currentTarget
        .querySelector<HTMLAnchorElement>('a[data-row-link]')
        ?.click();
    }}
  />
);
