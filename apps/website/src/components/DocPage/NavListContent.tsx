import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import type { ReactNode } from 'react';
import { useRevealActiveNavItem } from '~/hooks/useRevealActiveNavItem';
import { useScrollPositionPersistence } from '~/hooks/useScrollPositionPersistence';
import {
  collectFrameworkLogoKeys,
  FrameworkLogoSprite,
} from './FrameworkFilter';
import {
  type FrameworkFilterableNode,
  filterSectionByFramework,
} from './FrameworkFilter/filterSectionByFramework';
import {
  isSectionSelfActive,
  type NavItemData,
  NavSectionItem,
} from './NavSectionItem';

export type NavListContentProps<
  T extends FrameworkFilterableNode<T> = NavItemData,
> = {
  data: Record<string, T>;
  activeSlugs: string[];
  selectedFramework: string[] | null;
  scrollPersistenceKey: string;
  ariaLabel?: string;
  parentPath?: string;
  overviewText?: string;
  footer?: ReactNode;
};

export const NavListContent = <
  T extends FrameworkFilterableNode<T> = NavItemData,
>({
  data,
  activeSlugs,
  selectedFramework,
  scrollPersistenceKey,
  ariaLabel,
  parentPath,
  overviewText,
  footer,
}: NavListContentProps<T>) => {
  const navRef =
    useScrollPositionPersistence<HTMLDivElement>(scrollPersistenceKey);
  useRevealActiveNavItem(navRef, activeSlugs.join('/'));

  const filteredData = filterSectionByFramework(
    data,
    selectedFramework,
    (section) =>
      isSectionSelfActive(section as unknown as NavItemData, activeSlugs)
  );

  return (
    <ScrollFade
      ref={navRef}
      role="navigation"
      aria-label={ariaLabel}
      className="m-auto flex max-h-[calc(100vh-8.2rem)] max-w-xl min-w-40 flex-col gap-y-4 px-2 pt-6 pb-20"
    >
      <FrameworkLogoSprite logoKeys={collectFrameworkLogoKeys(data)} />
      {Object.entries(filteredData).map(([key, sectionData]) => (
        <div key={key} className="w-full">
          <NavSectionItem
            sectionKey={key}
            sectionData={sectionData as unknown as NavItemData}
            activeSlugs={activeSlugs}
            level={1}
            parentPath={parentPath}
            overviewText={overviewText}
          />
        </div>
      ))}

      {footer && (
        <div className="mt-3 flex flex-col gap-y-2 border-t border-border/60 pt-2">
          {footer}
        </div>
      )}
    </ScrollFade>
  );
};
