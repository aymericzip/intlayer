import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';

type SheetProps = {
  title: ReactNode;
  description: ReactNode;
  /** Link or control under the description. */
  aside?: ReactNode;
  children: ReactNode;
};

/**
 * Full-width panel covered by the next one while the page scrolls. Small
 * screens, where it may not fit, stack the panels plainly.
 */
export const Sheet: FC<SheetProps> = ({
  title,
  description,
  aside,
  children,
}) => (
  <article
    data-sheet
    className={cn(
      'relative flex flex-col border-t border-text/15 bg-background',
      '[@media(min-width:64rem)_and_(min-height:50rem)]:sticky',
      '[@media(min-width:64rem)_and_(min-height:50rem)]:top-14',
      '[@media(min-width:64rem)_and_(min-height:50rem)]:min-h-[calc(100svh-3.5rem)]',
      '[@media(min-width:64rem)_and_(min-height:50rem)]:rounded-t-[2rem]'
    )}
  >
    <div className="flex w-full flex-1 flex-col gap-8 px-4 py-14 sm:px-6 md:px-12 lg:gap-8 lg:py-12">
      <header className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-12">
        <h2 className="text-4xl leading-[1.05] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-6xl lg:col-span-7">
          {title}
        </h2>
        <div className="flex flex-col items-start gap-3 lg:col-span-5">
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            <InlineCommands>{description}</InlineCommands>
          </p>
          {aside}
        </div>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  </article>
);
