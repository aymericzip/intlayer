import { useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import {
  getSortableEndProps,
  getSortableItemProps,
  getSortableListProps,
  SORTABLE_ANCHOR_PROPS,
  SORTABLE_HANDLE_PROPS,
  type SortableMove,
  useDevice,
  useSortable,
} from '@intlayer/design-system/hooks';
import {
  ChartColumn as BarChart3,
  Book,
  BookText,
  Building2,
  CreditCard,
  Database,
  EllipsisVertical,
  FileText,
  Filter,
  Flag,
  FlaskConical,
  FolderKanban,
  GitBranch,
  Globe,
  HandCoins,
  Image,
  KeyRound,
  Layers,
  LayoutDashboard,
  type IconComponent,
  Mail,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Pin,
  PinOff,
  ScanLine,
  Settings,
  Shapes,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  SquareCode,
  SquareMousePointer,
  Table2,
  Tags,
  Target,
  TriangleAlert,
  User,
  Users,
  X,
} from '@intlayer/design-system/icons';
import { KeyboardShortcut } from '@intlayer/design-system/keyboard-shortcut';
import { PopoverStatic } from '@intlayer/design-system/popover';
import {
  App_Admin_Discussions_Path,
  App_Admin_Organizations_Path,
  App_Admin_Projects_Path,
  App_Admin_Users_Path,
  App_Dashboard_Analytics_Path,
  App_Dashboard_Assets_Path,
  App_Dashboard_Collections_Path,
  App_Dashboard_Database_Path,
  App_Dashboard_Dictionaries_Path,
  App_Dashboard_Editor_Path,
  App_Dashboard_Experiments_Path,
  App_Dashboard_Flags_Path,
  App_Dashboard_Glossary_Path,
  App_Dashboard_IDE_Path,
  App_Dashboard_Projects_Path,
  App_Dashboard_Scanner_Path,
  App_Dashboard_Tags_Path,
  App_Dashboard_Translate_Path,
  App_Dashboard_Variants_Path,
  App_Home_Path,
} from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import {
  getSidebarItemClassName,
  getSidebarItemStyle,
  SidebarHeading,
  SidebarTreeConnector,
} from '@intlayer/design-system/studio';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import { useLocation } from '@tanstack/react-router';
import { getHTMLTextDir, getPathWithoutLocale } from 'intlayer';
import { type FC, forwardRef, useEffect, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { useDashboardSidebar } from '#hooks/useDashboardSidebar';
import {
  REORDER_ATTRIBUTE,
  useReorderAnimation,
} from '#hooks/useReorderAnimation';
import type { UseScopedSidebarEntriesReturn } from '#hooks/useScopedSidebarEntries';
import { setUrlHash, useUrlHash } from '#hooks/useUrlHash';
import { MOBILE_MAX_WIDTH } from '#utils/breakpoints';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import {
  parsePinnedItemKey,
  resolveSidebarMoveAt,
  SIDEBAR_ROOT,
  type SidebarMoveResult,
} from '#utils/sidebarLayout';
import { DashboardNavbarProfile } from '../DashboardNavbar/DashboardNavbarProfile';
import { getSidebarButtonClassName } from './getSidebarButtonClassName';
import {
  getNavSectionId,
  getNavSectionRank,
  NAV_SECTIONS,
  type NavSection,
} from './navItems';
import { ReviewerMarketplaceBanner } from './ReviewerMarketplaceBanner';
import { SidebarBackButton } from './SidebarBackButton';
import { SidebarResizer } from './SidebarResizer';
import { SidebarSettings } from './SidebarSettings';

// Map icon names to components - must be done in client component
export const iconMap: Record<string, IconComponent> = {
  LayoutDashboard,
  SquareMousePointer,
  Book,
  BookText,
  Settings,
  FileText,
  Tags,
  Layers,
  Shapes,
  FolderKanban,
  Building2,
  HandCoins,
  Image,
  User,
  Shield,
  Globe,
  ScanLine,
  SquareCode,
  MessageSquare,
  BarChart3,
  Database,
  Flag,
  FlaskConical,
  Users,
  CreditCard,
  ShieldCheck,
  Mail,
  TriangleAlert,
  KeyRound,
  SlidersHorizontal,
  Sparkles,
  GitBranch,
  Target,
  Filter,
};

export const shouldHaveOrganizationRoutes = [
  App_Dashboard_Projects_Path,
  App_Dashboard_Tags_Path,
] as string[];

export const shouldHaveProjectRoutes = [
  App_Home_Path,
  App_Dashboard_Editor_Path,
  App_Dashboard_Translate_Path,
  App_Dashboard_Dictionaries_Path,
  App_Dashboard_Collections_Path,
  App_Dashboard_Variants_Path,
  App_Dashboard_Tags_Path,
  App_Dashboard_Glossary_Path,
  App_Dashboard_IDE_Path,
  App_Dashboard_Scanner_Path,
  App_Dashboard_Assets_Path,
  App_Dashboard_Analytics_Path,
  App_Dashboard_Database_Path,
  App_Dashboard_Flags_Path,
  App_Dashboard_Experiments_Path,
] as string[];

export const shouldHaveAdminRoutes = [
  App_Admin_Users_Path,
  App_Admin_Organizations_Path,
  App_Admin_Projects_Path,
  App_Admin_Discussions_Path,
] as string[];

export type SidebarNavigationItem = {
  key: string;
  href?: string;
  icon?: keyof typeof iconMap;
  label: string;
  title: string;
  description?: string;
  /** `danger` renders the entry in the error color. */
  tone?: 'danger';
  items?: SidebarNavigationItem[];
};

type SidebarEntryActions = Pick<
  UseScopedSidebarEntriesReturn,
  'pin' | 'unpin' | 'removeRecent' | 'isPinned'
>;

export type DashboardSidebarProps = {
  /** Actions of the database tables. */
  databaseSidebar?: SidebarEntryActions;
  /** Actions of the database records. */
  databaseRecordSidebar?: SidebarEntryActions;
  className?: string;
  items: SidebarNavigationItem[];
  /** Called when the user pins a recent dictionary to the sidebar. */
  onPinDictionary?: (dictionaryKey: string) => void;
  /** Called when the user unpins a previously pinned dictionary. */
  onUnpinDictionary?: (dictionaryKey: string) => void;
  /** Called when the user removes a dictionary from the sidebar. */
  onRemoveDictionary?: (dictionaryKey: string) => void;
  /** Called when the user pins a recent tag to the sidebar. */
  onPinTag?: (tagKey: string) => void;
  /** Called when the user unpins a previously pinned tag. */
  onUnpinTag?: (tagKey: string) => void;
  /** Called when the user removes a tag from the sidebar. */
  onRemoveTag?: (tagKey: string) => void;
  /** Called when the user pins a recent editor page to the sidebar. */
  onPinEditorPage?: (path: string) => void;
  /** Called when the user unpins a previously pinned editor page. */
  onUnpinEditorPage?: (path: string) => void;
  /** Called when the user removes an editor page from the sidebar. */
  onRemoveEditorPage?: (path: string) => void;
  /**
   * Keys that are currently pinned. Used to decide whether to render
   * a Pin or PinOff button on each dictionary sidebar item.
   */
  pinnedDictionaryKeys?: string[];
  pinnedTagKeys?: string[];
  pinnedEditorPageKeys?: string[];
  /**
   * Item keys (`dictionary-…`, `tag-…`, `record-…`) of every pinned
   * entry. Moving a recent entry pins it in its new position.
   */
  pinnedItemKeys?: ReadonlySet<string>;
  /** Called with the persisted changes implied by a drag-and-drop. */
  onMoveResult?: (result: SidebarMoveResult) => void;
  /** Called with a pinned item's new title; blank restores the original. */
  onRenameItem?: (itemKey: string, label: string) => void;
};

const getHrefHash = (href: string): string | null => {
  const hashIndex = href.indexOf('#');
  return hashIndex === -1 ? null : href.slice(hashIndex + 1);
};

const getHrefPath = (href: string): string => href.split('#')[0];

export const getCleanPath = (path: string): string => {
  // Remove leading "/" if present
  const cleanPath = path.startsWith('/') ? path.substring(1) : path;

  // Split the path into components
  const components = cleanPath.split('/');

  // If more than two components, keep only the first two
  if (components.length > 2) {
    return components.slice(0, 2).join('/');
  }

  // For single component "dashboard", you can choose to append "/"
  if (components.length === 1 && components[0] === 'dashboard') {
    return components[0];
  }

  // Return the path as is for other cases
  return cleanPath;
};

const isRecordItem = ({ key }: SidebarNavigationItem): boolean =>
  parsePinnedItemKey(key)?.kind === 'database-record';

/**
 * Whether an item leads to the open page. A record shares the clean path of
 * its table, so only its whole path counts.
 */
export const isSidebarItemOpen = (
  item: SidebarNavigationItem,
  pathWithoutLocale: string
): boolean => {
  if (!item.href) return false;
  if (isRecordItem(item)) return item.href === pathWithoutLocale;

  return (
    getCleanPath(getHrefPath(item.href)) === getCleanPath(pathWithoutLocale)
  );
};

/** Stable default so the prop never changes identity between renders. */
const EMPTY_PINNED_ITEM_KEYS: ReadonlySet<string> = new Set();

export type FlatSidebarItem = SidebarNavigationItem & {
  level: number;
  isLastChild?: boolean;
  continuationLevels: number[];
  /** Key of the item listing this one, `SIDEBAR_ROOT` at the top level. */
  parentKey: string;
  /** Lists whose last row is this one, the deepest first. */
  closedLists: { key: string; level: number }[];
};

export const filterItems = (
  nodes: SidebarNavigationItem[],
  context: {
    hasOrganization: boolean;
    hasProject: boolean;
    isSuperAdmin: boolean;
  }
): SidebarNavigationItem[] =>
  nodes
    .filter((el) => {
      const href = el.href as string;
      // Check permissions if href is restricted
      if (href) {
        if (
          shouldHaveOrganizationRoutes.includes(href) &&
          !context.hasOrganization
        )
          return false;
        if (shouldHaveProjectRoutes.includes(href) && !context.hasProject)
          return false;
        // The global admin panel is cloud-only
        if (
          shouldHaveAdminRoutes.includes(href) &&
          (IS_SELF_HOSTED || !context.isSuperAdmin)
        )
          return false;
      }

      return true;
    })
    .map((item) => ({
      ...item,
      items: item.items ? filterItems(item.items, context) : undefined,
    }))
    // Keep item if it has passed filter OR if it has children
    .filter((item) => {
      // If it has children, keep it.
      if (item.items && item.items.length > 0) return true;
      // If it has no children but had an href and passed the permission check, keep it.
      if (item.href) return true;
      return false;
    });

export const flattenItems = (
  nodes: SidebarNavigationItem[],
  level = 0,
  continuationLevels: number[] = [],
  parentKey: string = SIDEBAR_ROOT
): FlatSidebarItem[] => {
  const result: FlatSidebarItem[] = [];

  for (let i = 0; i < nodes.length; i++) {
    const item = nodes[i];
    const isLastChild = i === nodes.length - 1;

    result.push({
      ...item,
      level,
      isLastChild,
      continuationLevels,
      parentKey,
      closedLists: [],
    });

    if (item.items) {
      result.push(
        ...flattenItems(
          item.items,
          level + 1,
          level > 0 && !isLastChild
            ? [...continuationLevels, level]
            : continuationLevels,
          item.key
        )
      );
      if (item.items.length > 0) {
        result.at(-1)?.closedLists.push({ key: item.key, level: level + 1 });
      }
    }
  }

  return result;
};

/** Key of the legacy parent row whose children are shown as flat sections. */
const CONTENT_GROUP_KEY = 'content-group';

type SidebarSectionGroup = {
  id: NavSection['id'];
  headingKey?: NavSection['headingKey'];
  entries: FlatSidebarItem[];
};

/**
 * Splits the flat sidebar list into consecutive sections. A top-level item
 * opens its section; its nested rows stay with it.
 */
export const groupFlatItemsBySection = (
  flatItems: FlatSidebarItem[]
): SidebarSectionGroup[] => {
  const groups: SidebarSectionGroup[] = [];

  flatItems.forEach((item) => {
    const currentGroup = groups.at(-1);

    if (item.level === 0 || !currentGroup) {
      const sectionId = getNavSectionId(item.key);

      if (currentGroup?.id !== sectionId) {
        groups.push({
          id: sectionId,
          headingKey: NAV_SECTIONS.find((section) => section.id === sectionId)
            ?.headingKey,
          entries: [],
        });
      }
    }

    groups.at(-1)?.entries.push(item);
  });

  return groups;
};

/** Id of the sortable list of a section, whose items have several parents. */
const getSectionListId = (sectionId: NavSection['id']): string =>
  `sidebar-section:${sectionId}`;

/** Id of the sortable list a row belongs to. */
const getSidebarListId = ({
  key,
  level,
  parentKey,
}: FlatSidebarItem): string =>
  level === 0 ? getSectionListId(getNavSectionId(key)) : parentKey;

/** Empty line telling the drag and drop where a list ends. */
const renderListEnd = (listId: string, level: number, isCollapsed: boolean) => (
  <div
    key={`end-${listId}`}
    {...getSortableEndProps(listId)}
    data-tab-skip
    aria-hidden="true"
    // Cancels the gap the list adds around it
    className={cn(
      'pointer-events-none -mb-1 flex h-0 w-full',
      isCollapsed ? 'justify-center' : 'px-4'
    )}
    style={isCollapsed ? undefined : getSidebarItemStyle(level)}
  >
    <span {...SORTABLE_ANCHOR_PROPS} className="w-4 shrink-0" />
  </div>
);

type SidebarTabItemProps = Pick<
  DashboardSidebarProps,
  'databaseSidebar' | 'databaseRecordSidebar'
> & {
  item: FlatSidebarItem;
  activeKey: string;
  isCollapsed: boolean;
  pinnedDictionaryKeys: string[];
  pinnedTagKeys: string[];
  pinnedEditorPageKeys: string[];
  onPinDictionary?: (dictionaryKey: string) => void;
  onUnpinDictionary?: (dictionaryKey: string) => void;
  onRemoveDictionary?: (dictionaryKey: string) => void;
  onPinTag?: (tagKey: string) => void;
  onUnpinTag?: (tagKey: string) => void;
  onRemoveTag?: (tagKey: string) => void;
  onPinEditorPage?: (path: string) => void;
  onUnpinEditorPage?: (path: string) => void;
  onRemoveEditorPage?: (path: string) => void;
  pinDictionaryLabel: string;
  unpinDictionaryLabel: string;
  removeFromSidebarLabel: string;
  renameLabel: string;
  moreActionsLabel: string;
  onRenameItem?: (itemKey: string, label: string) => void;
};

const SidebarTabItem = forwardRef<HTMLDivElement, SidebarTabItemProps>(
  (
    {
      item,
      activeKey,
      isCollapsed,
      databaseSidebar,
      databaseRecordSidebar,
      pinnedDictionaryKeys,
      pinnedTagKeys,
      pinnedEditorPageKeys,
      onPinDictionary,
      onUnpinDictionary,
      onRemoveDictionary,
      onPinTag,
      onUnpinTag,
      onRemoveTag,
      onPinEditorPage,
      onUnpinEditorPage,
      onRemoveEditorPage,
      pinDictionaryLabel,
      unpinDictionaryLabel,
      removeFromSidebarLabel,
      renameLabel,
      moreActionsLabel,
      onRenameItem,
      ...props
    },
    ref
  ) => {
    const entry = parsePinnedItemKey(item.key);
    const FallbackIcon = entry
      ? {
          dictionary: Book,
          tag: Tags,
          'editor-page': FileText,
          database: Table2,
          'database-record': FileText,
        }[entry.kind]
      : null;
    const IconComponent = item.icon
      ? (iconMap[item.icon] ?? null)
      : FallbackIcon;
    const isChild = item.level > 0;
    const [isRenaming, setIsRenaming] = useState(false);
    const renameInputRef = useRef<HTMLInputElement>(null);
    const isRenameCancelledRef = useRef(false);

    useEffect(() => {
      if (isRenaming) renameInputRef.current?.focus();
    }, [isRenaming]);

    /** Closes the CSS-driven dropdown by dropping focus from its panel. */
    const closeMenu = () => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    };

    const [hrefPath, hrefHash] = item.href
      ? item.href.split('#')
      : ['#', undefined];
    const isPinnableItem = entry !== null;
    const actions =
      entry &&
      {
        dictionary: {
          pin: onPinDictionary,
          unpin: onUnpinDictionary,
          removeRecent: onRemoveDictionary,
          isPinned: (key: string) => pinnedDictionaryKeys.includes(key),
        },
        tag: {
          pin: onPinTag,
          unpin: onUnpinTag,
          removeRecent: onRemoveTag,
          isPinned: (key: string) => pinnedTagKeys.includes(key),
        },
        'editor-page': {
          pin: onPinEditorPage,
          unpin: onUnpinEditorPage,
          removeRecent: onRemoveEditorPage,
          isPinned: (key: string) => pinnedEditorPageKeys.includes(key),
        },
        database: databaseSidebar,
        'database-record': databaseRecordSidebar,
      }[entry.kind];
    const isItemPinned = entry && actions?.isPinned(entry.entry);
    const pinItem = () => entry && actions?.pin?.(entry.entry);
    const unpinItem = () => entry && actions?.unpin?.(entry.entry);
    const removeItem = () => {
      unpinItem();
      if (entry) actions?.removeRecent?.(entry.entry);
    };

    return (
      <div
        ref={ref}
        className="group/sidebar-item relative w-full"
        {...props}
        {...getSortableItemProps(item.key, {
          parentId: getSidebarListId(item),
          isContainer: item.items !== undefined,
        })}
        {...SORTABLE_HANDLE_PROPS}
      >
        <div {...{ [REORDER_ATTRIBUTE]: '' }} className="relative w-full">
          <Link
            to={item.href ? hrefPath : '#'}
            hash={hrefHash}
            onClick={(event) => {
              if (!item.href) return;
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0
              )
                return;
              // Whole paths: a table and its records share their first segments
              const targetPath = getPathWithoutLocale(hrefPath);
              const currentPath = getPathWithoutLocale(
                window.location.pathname
              );
              if (targetPath !== currentPath) return;
              event.preventDefault();
              setUrlHash(hrefHash ?? '');
            }}
            label={item.label}
            title={
              Array.from(item.title).length < 17
                ? undefined
                : item.description
                  ? `${item.title}\n\n${item.description}`
                  : item.title
            }
            color="text"
            variant="invisible-link"
            preload="viewport"
            className={getSidebarItemClassName({
              tone: item.tone,
              isCollapsed,
            })}
            style={isCollapsed ? undefined : getSidebarItemStyle(item.level)}
            isActive={activeKey === item.key}
            draggable={false}
          >
            {!isCollapsed && isChild && (
              <SidebarTreeConnector
                level={item.level}
                continuationLevels={item.continuationLevels}
              />
            )}

            <div
              {...SORTABLE_ANCHOR_PROPS}
              className="relative flex items-center justify-center"
            >
              {IconComponent && <IconComponent className="size-4 shrink-0" />}
              {isCollapsed && isItemPinned && (
                <Pin className="absolute -inset-e-2 -top-2 size-3 text-text/60" />
              )}
            </div>

            <span
              aria-hidden={isCollapsed}
              className={cn(
                'min-w-0 basis-0 overflow-hidden motion-safe:transition-[flex-grow,opacity] motion-safe:duration-200 motion-safe:ease-in-out',
                isCollapsed ? 'grow-0 opacity-0' : 'grow opacity-100'
              )}
            >
              <span
                className={cn(
                  'block max-w-full truncate',
                  isPinnableItem &&
                    'group-focus-within/sidebar-item:max-w-[calc(100%-2rem)] group-hover/sidebar-item:max-w-[calc(100%-2rem)] motion-safe:transition-[max-width] motion-safe:duration-150'
                )}
              >
                {/* Page paths start with a slash, which right-to-left text moves */}
                <bdi>{item.title}</bdi>
              </span>
            </span>
          </Link>

          {isRenaming && (
            <input
              ref={renameInputRef}
              aria-label={renameLabel}
              defaultValue={item.title}
              onFocus={(event) => event.currentTarget.select()}
              onBlur={(event) => {
                if (!isRenameCancelledRef.current) {
                  onRenameItem?.(item.key, event.currentTarget.value);
                }
                isRenameCancelledRef.current = false;
                setIsRenaming(false);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur();
                if (event.key === 'Escape') {
                  isRenameCancelledRef.current = true;
                  event.currentTarget.blur();
                }
              }}
              className={cn(
                'absolute inset-y-1 inset-e-2 z-20 rounded-md border border-text/30 bg-background px-2 text-sm text-text outline-none focus:border-text',
                item.level === 0 && 'inset-s-11',
                item.level === 1 && 'inset-s-16',
                item.level >= 2 && 'inset-s-20'
              )}
            />
          )}

          {/* Actions menu — shown on hover */}
          {!isCollapsed && isPinnableItem && (
            <div className="pointer-events-none absolute inset-e-2 top-1/2 z-10 -translate-y-1/2 scale-90 opacity-0 group-focus-within/sidebar-item:pointer-events-auto group-focus-within/sidebar-item:scale-100 group-focus-within/sidebar-item:opacity-100 group-hover/sidebar-item:pointer-events-auto group-hover/sidebar-item:scale-100 group-hover/sidebar-item:opacity-100 motion-safe:transition-[opacity,scale] motion-safe:duration-150">
              <DropDown identifier={`item-actions-${item.key}`}>
                <DropDown.Trigger
                  identifier={`item-actions-${item.key}`}
                  variant="hoverable"
                  color="text"
                  size="icon-sm"
                  label={moreActionsLabel}
                  aria-label={moreActionsLabel}
                  title={
                    Array.from(moreActionsLabel).length >= 17
                      ? moreActionsLabel
                      : undefined
                  }
                  Icon={EllipsisVertical}
                />
                <DropDown.Panel
                  identifier={`item-actions-${item.key}`}
                  isFocusable
                  align="end"
                >
                  <Container
                    className="min-w-40 gap-1 border border-neutral/10"
                    transparency="xs"
                    padding="sm"
                    roundedSize="2xl"
                  >
                    {isItemPinned && (
                      <Button
                        type="button"
                        variant="hoverable"
                        color="text"
                        size="sm"
                        className="w-full justify-start"
                        label={renameLabel}
                        Icon={Pencil}
                        onClick={() => {
                          closeMenu();
                          setIsRenaming(true);
                        }}
                      >
                        {renameLabel}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="hoverable"
                      color="text"
                      size="sm"
                      className="w-full justify-start"
                      label={
                        isItemPinned ? unpinDictionaryLabel : pinDictionaryLabel
                      }
                      Icon={isItemPinned ? PinOff : Pin}
                      onClick={() => {
                        closeMenu();
                        if (isItemPinned) unpinItem();
                        else pinItem();
                      }}
                    >
                      {isItemPinned ? unpinDictionaryLabel : pinDictionaryLabel}
                    </Button>
                    {!isItemPinned && (
                      <Button
                        type="button"
                        variant="hoverable"
                        color="text"
                        size="sm"
                        className="w-full justify-start"
                        label={removeFromSidebarLabel}
                        Icon={X}
                        onClick={() => {
                          closeMenu();
                          removeItem();
                        }}
                      >
                        {removeFromSidebarLabel}
                      </Button>
                    )}
                  </Container>
                </DropDown.Panel>
              </DropDown>
            </div>
          )}
        </div>
      </div>
    );
  }
);

export const DashboardSidebar: FC<DashboardSidebarProps> = ({
  className,
  items,
  onPinDictionary,
  onUnpinDictionary,
  onRemoveDictionary,
  onPinTag,
  onUnpinTag,
  onRemoveTag,
  onPinEditorPage,
  onUnpinEditorPage,
  onRemoveEditorPage,
  databaseSidebar,
  databaseRecordSidebar,
  pinnedDictionaryKeys = [],
  pinnedTagKeys = [],
  pinnedEditorPageKeys = [],
  pinnedItemKeys = EMPTY_PINNED_ITEM_KEYS,
  onMoveResult,
  onRenameItem,
}) => {
  const {
    collapseButton,
    sections: sectionHeadings,
    dashboardNavigation,
    sidebarNavigation,
    pinDictionary: pinDictionaryLabel,
    unpinDictionary: unpinDictionaryLabel,
    removeFromSidebar: removeFromSidebarLabel,
    renamePinnedItem: renameLabel,
    moreActions: moreActionsLabel,
  } = useIntlayer('dashboard-sidebar');
  const { locale } = useLocale();
  // The arrow points to the edge the sidebar folds against
  const collapseShortcut =
    getHTMLTextDir(locale) === 'rtl' ? 'Alt + ArrowRight' : 'Alt + ArrowLeft';
  const listRef = useReorderAnimation<HTMLElement>();
  const { isCollapsed, toggle: toggleCollapsed } = useDashboardSidebar();
  const { isMobile } = useDevice(MOBILE_MAX_WIDTH);
  const { pathname } = useLocation();
  const urlHash = useUrlHash();
  const { session } = useSession();

  const { organization, project, roles } = session ?? {};
  const isSuperAdmin =
    roles?.some((role: string) => role.toLowerCase() === 'admin') ?? false;

  const filteredNavItems = filterItems(items, {
    hasOrganization: !!organization,
    hasProject: !!project,
    isSuperAdmin,
  });

  // Content children are promoted to top level, then ordered by section
  // (stable sort keeps the user's order inside each section).
  const sectionedNavItems = filteredNavItems
    .flatMap((item) =>
      item.key === CONTENT_GROUP_KEY ? (item.items ?? []) : [item]
    )
    .sort(
      (first, second) =>
        getNavSectionRank(getNavSectionId(first.key)) -
        getNavSectionRank(getNavSectionId(second.key))
    );

  const flatNavItems = flattenItems(sectionedNavItems);
  const sectionGroups = groupFlatItemsBySection(flatNavItems);

  const pathWithoutLocale = getPathWithoutLocale(pathname);
  const cleanPath = getCleanPath(pathWithoutLocale);
  const pathMatchedItems = flatNavItems.filter((item) =>
    isSidebarItemOpen(item, pathWithoutLocale)
  );
  const openRecordItem = pathMatchedItems.find(isRecordItem);
  const hashedItems = pathMatchedItems.filter(
    (item) => item.href && getHrefHash(item.href) !== null
  );
  const defaultHash = hashedItems[0]?.href
    ? getHrefHash(hashedItems[0].href)
    : null;
  const activeHash =
    urlHash &&
    hashedItems.some((item) => item.href && getHrefHash(item.href) === urlHash)
      ? urlHash
      : defaultHash;
  let activeKey = cleanPath;
  let maxLevel = -1;

  // Optimized active key lookup
  for (const item of pathMatchedItems) {
    if (!item.href) continue;
    const itemHash = getHrefHash(item.href);
    if (hashedItems.length > 0) {
      if (itemHash !== activeHash) continue;
    } else if (itemHash) {
      continue;
    }
    if (item.level > maxLevel) {
      maxLevel = item.level;
      activeKey = item.key;
    }
  }

  if (openRecordItem) activeKey = openRecordItem.key;

  /** Resolves a drop among the displayed rows, `null` when it is refused. */
  const resolveMove = ({
    itemId,
    toListId,
    index,
  }: SortableMove): SidebarMoveResult | null => {
    const rows = flatNavItems.filter(
      (item) => getSidebarListId(item) === toListId
    );
    const isSection = rows[0]?.level === 0;

    // The sections order the top level: an item only lands in its own
    if (isSection && toListId !== getSectionListId(getNavSectionId(itemId))) {
      return null;
    }

    return resolveSidebarMoveAt({
      arrangedItems: items,
      pinnedItemKeys,
      draggedKey: itemId,
      siblingKeys: rows.map(({ key }) => key),
      parentKey: toListId,
      index,
    });
  };

  const { sortableRef } = useSortable({
    isTree: true,
    // Alt + an arrow collapses the sidebar
    isLevelKeyDisabled: true,
    canMove: (move) => resolveMove(move) !== null,
    onMove: (move) => {
      const result = resolveMove(move);
      if (result) onMoveResult?.(result);
      return move.itemId;
    },
  });

  if (isMobile) {
    return null;
  }

  return (
    <SidebarResizer>
      <aside
        aria-label={dashboardNavigation.value}
        className={cn(
          'flex h-full flex-col border-e border-neutral/20 bg-background',
          className
        )}
      >
        <Container
          className="flex h-full flex-col bg-background p-2 transition-all duration-300"
          roundedSize="none"
          transparency="full"
        >
          <div
            className={cn(
              'flex shrink-0 gap-1',
              isCollapsed ? 'flex-col items-center py-1' : 'h-10 items-center'
            )}
          >
            <SidebarBackButton isCollapsed={isCollapsed} />
            {project && <SidebarSettings />}
          </div>
          <nav
            ref={listRef}
            id="dashboard-sidebar-nav"
            aria-label={sidebarNavigation.value}
            className="flex min-h-0 flex-1 flex-col"
          >
            {/* Bleeds over the end padding, so the scrollbar stays off the items */}
            <ScrollFade className="-me-2 flex-1 pe-2">
              <div ref={sortableRef} className="relative mt-6 mb-10">
                <TabSelector
                  {...getSortableListProps('sidebar')}
                  selectedChoice={activeKey}
                  key={flatNavItems.length}
                  tabs={sectionGroups.flatMap((group, groupIndex) => {
                    const headingId = `dashboard-sidebar-section-${group.id}`;
                    const heading = group.headingKey
                      ? sectionHeadings[group.headingKey]
                      : undefined;

                    const sectionHeader =
                      groupIndex > 0 ? (
                        <div
                          key={`section-${group.id}`}
                          data-tab-skip
                          className="mx-3 mt-4 w-[calc(100%-1.5rem)] self-stretch"
                        >
                          {heading && !isCollapsed && (
                            <SidebarHeading id={headingId}>
                              {heading}
                            </SidebarHeading>
                          )}
                        </div>
                      ) : null;

                    return [
                      ...(sectionHeader ? [sectionHeader] : []),
                      ...group.entries.flatMap((item) => [
                        <SidebarTabItem
                          key={item.key}
                          item={item}
                          activeKey={activeKey}
                          isCollapsed={isCollapsed}
                          databaseSidebar={databaseSidebar}
                          databaseRecordSidebar={databaseRecordSidebar}
                          pinnedDictionaryKeys={pinnedDictionaryKeys}
                          pinnedTagKeys={pinnedTagKeys}
                          pinnedEditorPageKeys={pinnedEditorPageKeys}
                          onPinDictionary={onPinDictionary}
                          onUnpinDictionary={onUnpinDictionary}
                          onRemoveDictionary={onRemoveDictionary}
                          onPinTag={onPinTag}
                          onUnpinTag={onUnpinTag}
                          onRemoveTag={onRemoveTag}
                          onPinEditorPage={onPinEditorPage}
                          onUnpinEditorPage={onUnpinEditorPage}
                          onRemoveEditorPage={onRemoveEditorPage}
                          pinDictionaryLabel={String(pinDictionaryLabel)}
                          unpinDictionaryLabel={String(unpinDictionaryLabel)}
                          removeFromSidebarLabel={String(
                            removeFromSidebarLabel
                          )}
                          renameLabel={String(renameLabel)}
                          moreActionsLabel={String(moreActionsLabel)}
                          onRenameItem={onRenameItem}
                        />,
                        ...item.closedLists.map(({ key, level }) =>
                          renderListEnd(key, level, isCollapsed)
                        ),
                      ]),
                      renderListEnd(getSectionListId(group.id), 0, isCollapsed),
                    ];
                  })}
                  hoverable
                  color="text"
                  orientation="vertical"
                  className="h-auto! flex-col gap-1"
                />
              </div>
            </ScrollFade>
          </nav>

          {!isCollapsed && !IS_SELF_HOSTED && import.meta.env.DEV && (
            <ReviewerMarketplaceBanner />
          )}

          <div
            className={cn(
              'flex h-16 shrink-0 items-center border-t border-text/10',
              // Bleeds over the padding, so the divider spans the whole sidebar
              isCollapsed ? '-mx-2 justify-center px-2' : 'w-full justify-start'
            )}
          >
            <PopoverStatic
              identifier="dashboard-nav-collapse"
              className="w-full"
            >
              <Button
                Icon={isCollapsed ? PanelLeftOpen : PanelLeftClose}
                iconClassName="size-4"
                textAlign="left"
                className={cn('w-full', getSidebarButtonClassName(isCollapsed))}
                size={isCollapsed ? 'icon-lg' : 'md'}
                variant="hoverable"
                color="text"
                label={collapseButton.label.value}
                aria-expanded={!isCollapsed}
                aria-controls="dashboard-sidebar-nav"
                onClick={toggleCollapsed}
              >
                {isCollapsed ? undefined : collapseButton.text}
              </Button>

              <PopoverStatic.Detail
                identifier="dashboard-nav-collapse"
                yAlign="above"
              >
                <span
                  className={cn(
                    'flex items-center gap-3 text-sm text-nowrap text-text',
                    isCollapsed ? 'p-1.5' : 'py-2 ps-3 pe-2'
                  )}
                >
                  {!isCollapsed && collapseButton.label}
                  <KeyboardShortcut
                    shortcut={collapseShortcut}
                    onTriggered={toggleCollapsed}
                    size="sm"
                  />
                </span>
              </PopoverStatic.Detail>
            </PopoverStatic>
          </div>

          <div
            className={cn(
              // As tall as the paginated list footer, so that their dividers line up
              'flex h-16 shrink-0 items-center border-t border-text/10 px-2',
              isCollapsed ? '-mx-2' : 'w-full'
            )}
          >
            <DashboardNavbarProfile isCollapsed={isCollapsed} />
          </div>
        </Container>
      </aside>
    </SidebarResizer>
  );
};
