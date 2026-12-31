import { Book, type IconComponent, Info } from '@intlayer/design-system/icons';
import { App_Dashboard_Tags_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  DetailPageLayout,
  type DetailPageLayoutProps,
} from '../DetailPageLayout/DetailPageLayout';

export type TagPageTab = 'dictionaries' | 'details';

const TAG_PAGE_TABS: TagPageTab[] = ['dictionaries', 'details'];

const TAB_ICONS: Record<TagPageTab, IconComponent> = {
  dictionaries: Book,
  details: Info,
};

type TagPageLayoutProps = Pick<
  DetailPageLayoutProps<TagPageTab>,
  'title' | 'onTabChange' | 'rightContent' | 'footer' | 'children'
> & {
  /** Section shown. Without it, the page has no tabs. */
  tab?: TagPageTab;
};

/** Page of a tag: its dictionaries, then its details. */
export const TagPageLayout: FC<TagPageLayoutProps> = ({
  tab,
  children,
  ...props
}) => {
  const { returnToTagList, tabs } = useIntlayer('tag-details');
  // The list of dictionaries scrolls by itself, under its toolbar
  const isList = tab === 'dictionaries';

  return (
    <DetailPageLayout
      returnPath={App_Dashboard_Tags_Path}
      returnLabel={returnToTagList.text.value}
      tabs={
        tab &&
        TAG_PAGE_TABS.map((key) => ({
          key,
          label: tabs[key],
          Icon: TAB_ICONS[key],
        }))
      }
      activeTab={tab}
      isScrollable={!isList}
      {...props}
    >
      {isList ? (
        children
      ) : (
        <div className="flex w-full min-w-0 flex-col gap-8 py-6">
          {children}
        </div>
      )}
    </DetailPageLayout>
  );
};
