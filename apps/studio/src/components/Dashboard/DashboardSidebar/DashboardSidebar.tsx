import { useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { useDevice } from '@intlayer/design-system/hooks';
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
  App_Dashboard_IDE_Path,
  App_Dashboard_Projects_Path,
  App_Dashboard_Scanner_Path,
  App_Dashboard_Tags_Path,
  App_Dashboard_Translate_Path,
  App_Dashboard_Variants_Path,
  App_Home_Path,
} from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import { useLocation } from '@tanstack/react-router';
import {
  AnimatePresence,
  domMax,
  LazyMotion,
  m,
  useReducedMotion,
} from 'framer-motion';
import { getPathWithoutLocale } from 'intlayer';
import {
  BarChart3,
  Book,
  Building2,
  CreditCard,
  Database,
  EllipsisVertical,
  FileText,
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
  type LucideIcon,
  Mail,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  PenTool,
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
  Table2,
  Tags,
  TriangleAlert,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  type DragEvent,
  type FC,
  forwardRef,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { useDashboardSidebar } from '#hooks/useDashboardSidebar';
import type { UseScopedSidebarEntriesReturn } from '#hooks/useScopedSidebarEntries';
import { setUrlHash, useUrlHash } from '#hooks/useUrlHash';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import {
  parsePinnedItemKey,
  resolveSidebarMove,
  type SidebarMove,
  type SidebarMoveResult,
} from '#utils/sidebarLayout';
import { DashboardNavbarProfile } from '../DashboardNavbar/DashboardNavbarProfile';
import {
  getNavSectionId,
  getNavSectionRank,
  NAV_SECTIONS,
  type NavSection,
} from './navItems';
import { ReviewerMarketplaceBanner } from './ReviewerMarketplaceBanner';
import { SidebarBackButton } from './SidebarBackButton';
import { SidebarSettings } from './SidebarSettings';

// Map icon names to components - must be done in client component
export const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  PenTool,
  Book,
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

export type DashboardSidebarProps = {
  databaseSidebar?: Pick<
    UseScopedSidebarEntriesReturn,
    'pin' | 'unpin' | 'removeRecent' | 'isPinned'
  >;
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
   * Item keys (`dictionary-…`, `tag-…`, `editor-page-…`) of every pinned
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

/** Stable default so the prop never changes identity between renders. */
const EMPTY_PINNED_ITEM_KEYS: ReadonlySet<string> = new Set();

export type FlatSidebarItem = SidebarNavigationItem & {
  level: number;
  isLastChild?: boolean;
  continuationLevels: number[];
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
  continuationLevels: number[] = []
): FlatSidebarItem[] => {
  const result: FlatSidebarItem[] = [];

  for (let i = 0; i < nodes.length; i++) {
    const item = nodes[i];
    const isLastChild = i === nodes.length - 1;

    result.push({ ...item, level, isLastChild, continuationLevels });

    if (item.items) {
      result.push(
        ...flattenItems(
          item.items,
          level + 1,
          level > 0 && !isLastChild
            ? [...continuationLevels, level]
            : continuationLevels
        )
      );
    }
  }

  return result;
};

/** Key of the legacy parent row whose children are shown as flat sections. */
const CONTENT_GROUP_KEY = 'content-group';

type SidebarSectionGroup = {
  id: NavSection['id'];
  headingKey?: NavSection['headingKey'];
  entries: { item: FlatSidebarItem; index: number }[];
};

/**
 * Splits the flat sidebar list into consecutive sections. A top-level item
 * opens its section; its nested rows stay with it. `index` is the position in
 * the whole flat list (used by drag-and-drop).
 */
export const groupFlatItemsBySection = (
  flatItems: FlatSidebarItem[]
): SidebarSectionGroup[] => {
  const groups: SidebarSectionGroup[] = [];

  flatItems.forEach((item, index) => {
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

    groups.at(-1)?.entries.push({ item, index });
  });

  return groups;
};

/** Horizontal offset (px) of the level 2+ branch from the level 1 trunk */
const TREE_NESTED_BRANCH_OFFSET = 24;

type SidebarTreeConnectorProps = {
  level: number;
  continuationLevels: number[];
};

/**
 * Tree lines of a sidebar child row, drawn as a single SVG.
 *
 * Stacked bordered divs left sub-pixel seams between segments, so every
 * segment is an svg stroke. Paths are drawn from the vertical center (group
 * translated by 50% of the svg height) and overflow to the row edges, where
 * the svg clips them. The svg overhangs the row by 2px on each side to bridge
 * the `gap-1` between rows. Group opacity keeps overlapping strokes uniform.
 */
const SidebarTreeConnector: FC<SidebarTreeConnectorProps> = ({
  level,
  continuationLevels,
}) => {
  const branchX = (level - 1) * TREE_NESTED_BRANCH_OFFSET;

  return (
    <>
      {continuationLevels.map((depth) => (
        <span
          key={depth}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-px bg-neutral/40"
          style={{
            insetInlineStart: 16 + (depth - 1) * TREE_NESTED_BRANCH_OFFSET,
          }}
        />
      ))}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-px bg-neutral/40"
        style={{ insetInlineStart: 16 + branchX }}
      />
    </>
  );
};

type SidebarTabItemProps = {
  databaseSidebar?: DashboardSidebarProps['databaseSidebar'];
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
  shouldReduceMotion?: boolean;
  isDragging: boolean;
  gapSide?: 'above' | 'below';
  /** Placement indicator shown while a valid drop hovers this row. */
  dropPlacement: SidebarMove['placement'] | null;
  onItemDragStart: (itemKey: string) => void;
  onItemDragOver: (event: DragEvent<HTMLElement>, itemKey: string) => void;
  onItemDrop: (event: DragEvent<HTMLElement>, itemKey: string) => void;
  onItemDragEnd: () => void;
  onItemDragLeave: () => void;
};

const SidebarTabItem = forwardRef<HTMLDivElement, SidebarTabItemProps>(
  (
    {
      item,
      activeKey,
      isCollapsed,
      databaseSidebar,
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
      shouldReduceMotion,
      isDragging,
      gapSide,
      dropPlacement,
      onItemDragStart,
      onItemDragOver,
      onItemDrop,
      onItemDragEnd,
      onItemDragLeave,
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
        className={cn(
          'group/sidebar-item relative w-full motion-safe:transition-opacity',
          isDragging && 'opacity-40'
        )}
        {...props}
        draggable={!isRenaming}
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', item.key);
          onItemDragStart(item.key);
        }}
        onDragOver={(event) => onItemDragOver(event, item.key)}
        onDrop={(event) => onItemDrop(event, item.key)}
        onDragEnd={onItemDragEnd}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            onItemDragLeave();
        }}
      >
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-2 z-20 h-0.5 rounded-full bg-text motion-safe:transition-[scale,opacity] motion-safe:duration-150',
            dropPlacement && dropPlacement !== 'inside'
              ? 'scale-x-100 opacity-100'
              : 'scale-x-90 opacity-0',
            dropPlacement === 'before' ? '-top-1' : '-bottom-1'
          )}
        />
        <m.div
          className={cn(
            'relative w-full motion-safe:transition-[translate] motion-safe:duration-150',
            gapSide === 'above' && '-translate-y-1',
            gapSide === 'below' && 'translate-y-1'
          )}
          layout={shouldReduceMotion ? false : 'position'}
          transition={{
            layout: { type: 'spring', stiffness: 480, damping: 40 },
          }}
        >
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
              const targetPath = getCleanPath(getPathWithoutLocale(hrefPath));
              const currentPath = getCleanPath(
                getPathWithoutLocale(window.location.pathname)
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
            className={cn(
              'relative flex w-full items-center justify-center rounded-lg px-2 py-2 group-data-[active=true]/sidebar-item:font-medium aria-[current]:bg-current/0',
              item.tone === 'danger'
                ? 'text-error/80 group-data-[active=true]/sidebar-item:text-error hover:text-error'
                : 'text-text/80 group-data-[active=true]/sidebar-item:text-text',
              dropPlacement === 'inside' &&
                'bg-text/10 ring-1 ring-text/30 ring-inset',
              !isCollapsed && 'justify-start gap-3 px-4'
            )}
            style={
              !isCollapsed && isChild
                ? {
                    paddingInlineStart:
                      16 + item.level * TREE_NESTED_BRANCH_OFFSET,
                  }
                : undefined
            }
            isActive={activeKey === item.key}
            draggable={false}
          >
            {!isCollapsed && isChild && (
              <SidebarTreeConnector
                level={item.level}
                continuationLevels={item.continuationLevels}
              />
            )}

            <div className="relative flex items-center justify-center">
              {IconComponent && <IconComponent className="size-4 shrink-0" />}
              {isCollapsed && isItemPinned && (
                <Pin className="absolute -top-2 -right-2 size-3 text-text/60" />
              )}
            </div>

            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <m.span
                  initial={
                    shouldReduceMotion ? false : { opacity: 0, width: 0 }
                  }
                  animate={
                    shouldReduceMotion ? false : { opacity: 1, width: 'auto' }
                  }
                  exit={
                    shouldReduceMotion ? undefined : { opacity: 0, width: 0 }
                  }
                  transition={
                    shouldReduceMotion
                      ? undefined
                      : { duration: 0.2, ease: 'easeInOut' }
                  }
                  className="min-w-0 grow overflow-hidden"
                >
                  <span
                    className={cn(
                      'block max-w-full truncate',
                      isPinnableItem &&
                        'group-focus-within/sidebar-item:max-w-[calc(100%-2rem)] group-hover/sidebar-item:max-w-[calc(100%-2rem)] motion-safe:transition-[max-width] motion-safe:duration-150'
                    )}
                  >
                    {item.title}
                  </span>
                </m.span>
              )}
            </AnimatePresence>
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
                'absolute inset-y-1 inset-e-2 z-20 rounded-md border border-text/30 bg-background px-2 text-text outline-none focus:border-text',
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
        </m.div>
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
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { isCollapsed, toggle: toggleCollapsed } = useDashboardSidebar();
  const [draggedKey, setDraggedKey] = useState<string | null>(null);
  const [dropIndicator, setDropIndicator] = useState<{
    key: string;
    placement: SidebarMove['placement'];
  } | null>(null);
  const { isMobile } = useDevice();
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

  const cleanPath = getCleanPath(getPathWithoutLocale(pathname));
  const pathMatchedItems = flatNavItems.filter(
    (item) => item.href && getCleanPath(getHrefPath(item.href)) === cleanPath
  );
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

  const getDropPlacement = (
    event: DragEvent<HTMLElement>,
    targetKey: string
  ): SidebarMove['placement'] | null => {
    if (!draggedKey) return null;

    const { top, height } = event.currentTarget.getBoundingClientRect();
    const fraction = (event.clientY - top) / height;
    const acceptsChildren = flatNavItems.find(
      (item) => item.key === targetKey
    )?.items;
    const placement =
      acceptsChildren && fraction >= 0.3 && fraction <= 0.7
        ? 'inside'
        : fraction < 0.5
          ? 'before'
          : 'after';

    return resolveSidebarMove({
      arrangedItems: items,
      pinnedItemKeys,
      draggedKey,
      targetKey,
      placement,
    })
      ? placement
      : null;
  };

  const resetDrag = () => {
    setDraggedKey(null);
    setDropIndicator(null);
  };

  const handleItemDragOver = (
    event: DragEvent<HTMLElement>,
    targetKey: string
  ) => {
    const placement = getDropPlacement(event, targetKey);

    if (!placement) {
      setDropIndicator(null);
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setDropIndicator((previous) =>
      previous?.key === targetKey && previous.placement === placement
        ? previous
        : { key: targetKey, placement }
    );
  };

  const handleItemDrop = (event: DragEvent<HTMLElement>, targetKey: string) => {
    const placement = getDropPlacement(event, targetKey);
    resetDrag();

    if (!draggedKey || !placement) return;
    event.preventDefault();

    const result = resolveSidebarMove({
      arrangedItems: items,
      pinnedItemKeys,
      draggedKey,
      targetKey,
      placement,
    });

    if (result) onMoveResult?.(result);
  };

  // An insertion after a section belongs below its last visible descendant.
  let indicatorIndex = flatNavItems.findIndex(
    (item) => item.key === dropIndicator?.key
  );
  if (indicatorIndex >= 0 && dropIndicator?.placement === 'after') {
    const level = flatNavItems[indicatorIndex].level;
    while (flatNavItems[indicatorIndex + 1]?.level > level) indicatorIndex++;
  }

  const gapIndex =
    indicatorIndex < 0 || dropIndicator?.placement === 'inside'
      ? -1
      : indicatorIndex + (dropIndicator?.placement === 'after' ? 1 : 0);

  if (isMobile) {
    return null;
  }

  return (
    <aside
      aria-label={dashboardNavigation.value}
      className={cn(
        'sticky top-0 z-40 flex shrink-0 flex-col border-e border-neutral/20 bg-background transition-all duration-300',
        isCollapsed ? 'w-16' : 'w-80',
        className
      )}
    >
      <Container
        className={cn(
          'flex h-full flex-col bg-background p-2 transition-all duration-300',
          !isCollapsed && 'pe-0'
        )}
        roundedSize="none"
        transparency="full"
      >
        <div
          className={cn(
            'flex shrink-0 gap-1',
            isCollapsed
              ? 'flex-col items-center py-1'
              : 'me-2 h-10 items-center'
          )}
        >
          <SidebarBackButton isCollapsed={isCollapsed} />
          {project && <SidebarSettings />}
        </div>
        <nav
          id="dashboard-sidebar-nav"
          aria-label={sidebarNavigation.value}
          className="flex min-h-0 flex-1 flex-col"
        >
          <ScrollFade className={cn('flex-1', !isCollapsed && 'pe-5')}>
            <LazyMotion features={domMax}>
              <TabSelector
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
                          <h2
                            id={headingId}
                            className="mb-1 px-1 text-start text-xs font-medium tracking-wider text-text/50 uppercase"
                          >
                            {heading}
                          </h2>
                        )}
                      </div>
                    ) : null;

                  return [
                    ...(sectionHeader ? [sectionHeader] : []),
                    ...group.entries.map(({ item, index }) => (
                      <SidebarTabItem
                        key={item.key}
                        item={item}
                        activeKey={activeKey}
                        isCollapsed={isCollapsed}
                        databaseSidebar={databaseSidebar}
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
                        removeFromSidebarLabel={String(removeFromSidebarLabel)}
                        renameLabel={String(renameLabel)}
                        moreActionsLabel={String(moreActionsLabel)}
                        onRenameItem={onRenameItem}
                        shouldReduceMotion={shouldReduceMotion}
                        dropPlacement={
                          dropIndicator && index === indicatorIndex
                            ? dropIndicator.placement
                            : null
                        }
                        isDragging={draggedKey === item.key}
                        gapSide={
                          index === gapIndex
                            ? 'below'
                            : index + 1 === gapIndex
                              ? 'above'
                              : undefined
                        }
                        onItemDragStart={setDraggedKey}
                        onItemDragOver={handleItemDragOver}
                        onItemDrop={handleItemDrop}
                        onItemDragEnd={resetDrag}
                        onItemDragLeave={() => setDropIndicator(null)}
                      />
                    )),
                  ];
                })}
                hoverable
                color="text"
                orientation="vertical"
                className="mt-6 mb-10 h-auto! flex-col gap-1"
              />
            </LazyMotion>
          </ScrollFade>
        </nav>

        {!isCollapsed && !IS_SELF_HOSTED && import.meta.env.DEV && (
          <ReviewerMarketplaceBanner />
        )}

        <div
          className={cn(
            // Matches the paginated list footer (pt-4 + 38px row + 16px bottom,
            // plus a 1px tweak) so both bottom dividers line up.
            'flex border-t border-text/10 pt-4 pb-2.25',
            // Bleeds over the padding, so the divider spans the whole sidebar
            isCollapsed ? '-mx-2 justify-center px-2' : 'w-full justify-start'
          )}
        >
          <PopoverStatic identifier="dashboard-nav-collapse" className="w-full">
            <Button
              Icon={() =>
                isCollapsed ? (
                  <PanelLeftOpen className="size-4" />
                ) : (
                  <PanelLeftClose className="size-4" />
                )
              }
              className={cn(
                'min-h-9.5 w-full text-text/80',
                isCollapsed && 'justify-center! px-0!'
              )}
              size={isCollapsed ? 'icon-lg' : 'md'}
              variant="hoverable"
              color="text"
              label={collapseButton.label.value}
              aria-expanded={!isCollapsed}
              aria-controls="dashboard-sidebar-nav"
              onClick={toggleCollapsed}
            >
              {!isCollapsed && (
                <span className="ms-4 block w-full text-start">
                  {collapseButton.text}
                </span>
              )}
            </Button>

            <PopoverStatic.Detail identifier="dashboard-nav-collapse">
              <KeyboardShortcut
                shortcut="Alt + ArrowLeft"
                onTriggered={toggleCollapsed}
                size="sm"
              />
            </PopoverStatic.Detail>
          </PopoverStatic>
        </div>

        {!isCollapsed && (
          <div className="flex h-16 w-full shrink-0 items-center border-t border-text/10 px-2">
            <DashboardNavbarProfile />
          </div>
        )}
      </Container>
    </aside>
  );
};
