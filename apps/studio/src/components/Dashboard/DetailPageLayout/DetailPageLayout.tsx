import { Button } from '@intlayer/design-system/button';
import { ArrowLeft } from '@intlayer/design-system/icons';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import type { PropsWithChildren, ReactNode } from 'react';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';

export type DetailPageTab<TabKey extends string> = {
  key: TabKey;
  label: ReactNode;
};

export type DetailPageLayoutProps<TabKey extends string> = PropsWithChildren<{
  /** List opened by the back button. */
  returnPath: string;
  returnLabel: string;
  /** Logo before the title. */
  media?: ReactNode;
  title?: ReactNode;
  /** Sections of the page, shown one at a time by the caller. */
  tabs?: DetailPageTab<TabKey>[];
  activeTab?: TabKey;
  onTabChange?: (tab: TabKey) => void;
  /** End side of the top bar. */
  rightContent?: ReactNode;
  /** Bottom bar, always visible. */
  footer?: ReactNode;
  /** `false` when the content scrolls by itself, e.g. under a toolbar. */
  isScrollable?: boolean;
}>;

/**
 * Page of one entity, with the same bars as the page of a dictionary: only the
 * content between them scrolls.
 */
export const DetailPageLayout = <TabKey extends string>({
  returnPath,
  returnLabel,
  media,
  title,
  tabs,
  activeTab,
  onTabChange,
  rightContent,
  footer,
  isScrollable = true,
  children,
}: DetailPageLayoutProps<TabKey>) => {
  const navigate = useLocalizedNavigate();

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col">
      <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 border-b border-neutral/20 px-4">
        <Button
          type="button"
          onClick={() => navigate({ to: returnPath })}
          variant="hoverable"
          color="text"
          size="icon-md"
          Icon={ArrowLeft}
          label={returnLabel}
          title={returnLabel}
        />
        {title && (
          <div className="flex min-w-0 items-center gap-2">
            {media}
            <h2 className="min-w-0 truncate text-sm font-medium" dir="auto">
              {title}
            </h2>
          </div>
        )}
        {tabs && activeTab && (
          <ScrollFade
            orientation="horizontal"
            className="max-w-full min-w-0 [scrollbar-width:none]"
          >
            <TabSelector
              selectedChoice={activeTab}
              tabs={tabs.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  data-active={activeTab === key}
                  onClick={() => onTabChange?.(key)}
                  className="cursor-pointer rounded-md px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-text/40"
                >
                  {label}
                </button>
              ))}
              hoverable
              indicator="underline"
              color="text"
              className="h-auto w-max"
            />
          </ScrollFade>
        )}
        {rightContent && (
          <div className="ms-auto flex items-center gap-3 py-1">
            {rightContent}
          </div>
        )}
      </div>

      {isScrollable ? (
        <ScrollFade className="min-h-0 flex-1">{children}</ScrollFade>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      )}

      {footer && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-neutral/20 px-4 py-3">
          {footer}
        </div>
      )}
    </div>
  );
};
