import { cn } from '@intlayer/design-system/utils';
import { useIntlayer } from 'react-intlayer';
import {
  DetailPageLayout,
  type DetailPageLayoutProps,
} from '../DetailPageLayout/DetailPageLayout';

type AdminDetailLayoutProps<TabKey extends string> = Omit<
  DetailPageLayoutProps<TabKey>,
  'returnLabel' | 'footer' | 'isScrollable'
> & {
  contentClassName?: string;
};

/** Page of an admin record: its bar, then a centered column. */
export const AdminDetailLayout = <TabKey extends string>({
  contentClassName,
  children,
  ...props
}: AdminDetailLayoutProps<TabKey>) => {
  const { returnToList } = useIntlayer('admin-entity-page');

  return (
    <DetailPageLayout returnLabel={returnToList.value} {...props}>
      <div
        className={cn(
          'mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6',
          contentClassName
        )}
      >
        {children}
      </div>
    </DetailPageLayout>
  );
};
