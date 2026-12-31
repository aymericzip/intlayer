import { Button } from '@intlayer/design-system/button';
import { ArrowLeft } from '@intlayer/design-system/icons';
import { App_Dashboard_Tags_Path } from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';

type TagPageLayoutProps = PropsWithChildren<{
  title?: ReactNode;
  /** End side of the top bar. */
  rightContent?: ReactNode;
  /** Bottom bar: deletion on the start side, save on the end side. */
  footer?: ReactNode;
}>;

/** Page of a tag, with the same bars as the page of a dictionary. */
export const TagPageLayout: FC<TagPageLayoutProps> = ({
  title,
  rightContent,
  footer,
  children,
}) => {
  const navigate = useLocalizedNavigate();
  const { returnToTagList } = useIntlayer('tag-details');

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <div className="flex min-h-12 shrink-0 items-center gap-4 border-b border-neutral/20 px-4 py-1">
        <Button
          type="button"
          onClick={() => navigate({ to: App_Dashboard_Tags_Path })}
          variant="hoverable"
          color="text"
          size="icon-md"
          Icon={ArrowLeft}
          label={returnToTagList.label.value}
          title={returnToTagList.text.value}
        />
        {title && (
          <h2 className="min-w-0 truncate text-sm font-medium" dir="auto">
            {title}
          </h2>
        )}
        {rightContent && <div className="ms-auto">{rightContent}</div>}
      </div>

      <ScrollFade className="min-h-0 flex-1">
        <div className="flex w-full min-w-0 flex-col gap-8 py-6">
          {children}
        </div>
      </ScrollFade>

      {footer && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-neutral/20 px-4 py-3">
          {footer}
        </div>
      )}
    </div>
  );
};
