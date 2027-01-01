import {
  useGetDatabaseTables,
  useGetDictionariesIndex,
  useGetTags,
} from '@intlayer/design-system/api';
import { buttonVariants } from '@intlayer/design-system/button';
import { Command, CommandRoot } from '@intlayer/design-system/command';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CornerDownLeft,
  FileText,
  type IconComponent,
  Monitor,
  Moon,
  Search,
  Sun,
  Table2,
  Tag,
} from '@intlayer/design-system/icons';
import {
  App_Dashboard_Dictionaries_Path,
  getAppDatabaseTableRoute,
} from '@intlayer/design-system/routes';
import {
  type FC,
  type MouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useIntlayer } from 'react-intlayer';
import { useTheme } from '#/providers/ThemeProvider';
import { Link } from '#components/Link/Link';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { listIndexedDictionaries } from '#utils/listIndexedDictionaries';
import { splitHref } from '#utils/splitHref';
import {
  filterGlobalSearchItems,
  GLOBAL_SEARCH_GROUPS,
  type GlobalSearchGroup,
  type GlobalSearchItem,
} from './globalSearchItems';

export type GlobalSearchPage = {
  key: string;
  title: string;
  href: string;
  Icon?: IconComponent;
  /** Title of the page holding this section, shown before the title. */
  parentTitle?: string;
};

export type GlobalSearchProps = {
  /** Navigation pages available to the user. */
  pages: readonly GlobalSearchPage[];
  /** Which surface hosts the trigger; changes the trigger sizing. */
  variant?: 'header' | 'sidebar';
  /** Collapsed sidebar: renders the trigger as an icon button only. */
  isCollapsed?: boolean;
};

/** Whether the event is Ctrl+K (or Cmd+K), the palette shortcut. */
const isSearchShortcut = (event: KeyboardEvent): boolean =>
  (event.ctrlKey || event.metaKey) &&
  !event.altKey &&
  !event.shiftKey &&
  event.key.toLowerCase() === 'k';

/**
 * Global command palette: a header trigger plus a Ctrl/Cmd+K modal searching
 * pages, dictionaries, tags and quick actions of the current project.
 */
export const GlobalSearch: FC<GlobalSearchProps> = ({
  pages,
  variant = 'header',
  isCollapsed = false,
}) => {
  const content = useIntlayer('global-search');
  const navigate = useLocalizedNavigate();
  const { setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Capture phase: works while an input has focus, and beats page shortcuts.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isSearchShortcut(event)) return;

      event.preventDefault();
      setIsOpen((previous) => !previous);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  // Focus the search input when the palette opens.
  useEffect(() => {
    if (!isOpen) return;

    let animationFrame: number | undefined;
    let remainingAttempts = 10;

    const focusInput = () => {
      const input = inputRef.current;
      if (!input) return;

      input.focus();
      if (document.activeElement !== input && remainingAttempts > 0) {
        remainingAttempts -= 1;
        animationFrame = requestAnimationFrame(focusInput);
      }
    };

    animationFrame = requestAnimationFrame(focusInput);

    return () => {
      if (animationFrame !== undefined) cancelAnimationFrame(animationFrame);
    };
  }, [isOpen]);

  const closeSearch = () => {
    setIsOpen(false);
    setSearch('');
  };

  // Escape closes the palette and the page behind it stops scrolling while open.
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      setSearch('');
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Lists are fetched on first open only.
  const { data: dictionariesResponse } = useGetDictionariesIndex({
    enabled: isOpen,
  });
  const { data: tagsResponse } = useGetTags(
    { pageSize: 1000, includeDictionaryTags: 'true' },
    { enabled: isOpen }
  );

  const { data: tablesResponse } = useGetDatabaseTables({ enabled: isOpen });

  const items = useMemo<GlobalSearchItem[]>(() => {
    const select = (onSelect: () => void) => () => {
      closeSearch();
      onSelect();
    };

    return [
      ...pages.map(
        ({ key, title, href, Icon, parentTitle }): GlobalSearchItem => ({
          id: `page:${key}`,
          group: 'pages',
          label: title,
          parentLabel: parentTitle,
          // The key (`project-access-keys`) matches in every locale
          keywords: parentTitle
            ? [parentTitle, key.replaceAll('-', ' ')]
            : undefined,
          Icon,
          href,
          onSelect: select(() => navigate(splitHref(href))),
        })
      ),
      // The variants of a dictionary share its key, and its page
      ...[
        ...new Set(
          listIndexedDictionaries(dictionariesResponse?.data).map(
            ({ key }) => key
          )
        ),
      ].map((key): GlobalSearchItem => ({
        id: `dictionary:${key}`,
        group: 'dictionaries',
        label: key,
        Icon: FileText,
        href: `${App_Dashboard_Dictionaries_Path}/${key}`,
        onSelect: select(() =>
          navigate({
            to: `${App_Dashboard_Dictionaries_Path}/$dictionaryKey`,
            params: { dictionaryKey: key },
          })
        ),
      })),
      ...(tablesResponse?.data?.tables ?? [])
        .filter(({ status }) => status !== 'archived')
        .map(({ name }): GlobalSearchItem => ({
          id: `table:${name}`,
          group: 'tables',
          label: name,
          Icon: Table2,
          href: getAppDatabaseTableRoute(name),
          onSelect: select(() =>
            navigate({ to: '/database/$table', params: { table: name } })
          ),
        })),
      ...(tagsResponse?.data ?? []).map(({ key, name }): GlobalSearchItem => ({
        id: `tag:${key}`,
        group: 'tags',
        label: name ?? key,
        keywords: [key],
        Icon: Tag,
        href: `/tags/${key}`,
        onSelect: select(() =>
          navigate({ to: '/tags/$tagKey', params: { tagKey: key } })
        ),
      })),
      ...(
        [
          ['light', content.themeLight.value, Sun],
          ['dark', content.themeDark.value, Moon],
          ['system', content.themeSystem.value, Monitor],
        ] as const
      ).map(([theme, label, Icon]): GlobalSearchItem => ({
        id: `action:theme-${theme}`,
        group: 'actions',
        label,
        keywords: ['theme', theme],
        Icon,
        onSelect: select(() => setTheme(theme)),
      })),
    ];
  }, [
    pages,
    dictionariesResponse,
    tablesResponse,
    tagsResponse,
    content,
    navigate,
    setTheme,
  ]);

  const results = useMemo(
    () => filterGlobalSearchItems(items, search),
    [items, search]
  );

  /** Plain clicks run the item selection; modified clicks open natively. */
  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    selectItem: () => void
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.button !== 0
    ) {
      event.stopPropagation();
      return;
    }

    // `Command.Item` skips `onSelect` on a prevented default, so run the
    // selection ourselves instead of relying on the event bubbling up.
    event.preventDefault();
    event.stopPropagation();
    selectItem();
  };

  const groupHeadings: Record<GlobalSearchGroup, string> = {
    pages: content.groupPages.value,
    dictionaries: content.groupDictionaries.value,
    tables: content.groupTables.value,
    tags: content.groupTags.value,
    actions: content.groupActions.value,
  };

  return (
    <>
      <button
        type="button"
        aria-label={content.triggerLabel.value}
        onClick={() => setIsOpen(true)}
        className={buttonVariants({
          variant: 'outline-subtle',
          size: 'custom',
          // Muted, as a placeholder
          color: 'custom',
          roundedSize: 'sm',
          className:
            variant === 'sidebar'
              ? isCollapsed
                ? 'size-8 text-text/60'
                : 'h-9 w-full gap-2 ps-3 pe-1.5 text-sm text-text/60'
              : 'h-9 gap-2 text-sm text-text/60 max-lg:w-9 lg:w-80 lg:ps-3 lg:pe-1.5',
        })}
      >
        <Search className="size-4 shrink-0" />
        {variant === 'sidebar' ? (
          !isCollapsed && (
            <>
              <span className="min-w-0 flex-1 truncate text-start">
                {content.triggerText}
              </span>
              <kbd
                dir="ltr"
                className="rounded-md border border-text/10 px-2 py-0.5 font-sans text-xs"
              >
                ⌘ K
              </kbd>
            </>
          )
        ) : (
          <>
            <span className="hidden min-w-0 flex-1 truncate text-start lg:inline">
              {content.triggerText}
            </span>
            <kbd
              dir="ltr"
              className="hidden rounded-md border border-text/10 px-2 py-0.5 font-sans text-xs lg:inline"
            >
              ⌘ K
            </kbd>
          </>
        )}
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-100 flex items-start justify-center overflow-y-auto bg-background/60 p-4 pt-[12vh]"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeSearch();
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={content.triggerLabel.value}
              className="flex h-[65vh] max-h-176 w-full max-w-208 flex-col overflow-hidden rounded-2xl border border-neutral/20 bg-background text-text shadow-2xl [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl"
            >
              <CommandRoot className="flex min-h-0 flex-1 flex-col gap-0 rounded-none px-0 py-0">
                <div className="relative shrink-0">
                  <Command.Input
                    ref={inputRef}
                    value={search}
                    onValueChange={setSearch}
                    placeholder={content.placeholder.value}
                    className="flex h-16 shrink-0 items-center gap-3 rounded-none! border-b border-neutral/20 bg-transparent! px-4! py-0! pe-16! ring-0! transition-none! focus-within:ring-0! hover:ring-0! [&>input]:text-base [&>input]:text-text [&>input]:placeholder:text-neutral [&>svg]:size-4 [&>svg]:opacity-60"
                  />
                  <kbd className="pointer-events-none absolute inset-e-4 top-1/2 -translate-y-1/2 rounded-md border border-neutral/20 bg-text/5 px-2 py-0.5 font-sans text-xs text-neutral">
                    Esc
                  </kbd>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
                  <Command.List className="max-h-none overflow-visible">
                    <Command.Empty className="py-10 text-center text-sm text-neutral">
                      {content.empty}
                    </Command.Empty>
                    {GLOBAL_SEARCH_GROUPS.map((group) => (
                      <Command.Group
                        key={group}
                        heading={groupHeadings[group]}
                        className="mb-3 p-0 **:data-command-group-heading:px-3 **:data-command-group-heading:py-2 **:data-command-group-heading:text-xs **:data-command-group-heading:font-semibold **:data-command-group-heading:text-neutral"
                      >
                        <div className="flex flex-col gap-0.5">
                          {results
                            .filter((item) => item.group === group)
                            .map(
                              ({
                                id,
                                label,
                                parentLabel,
                                keywords,
                                Icon,
                                href,
                                onSelect,
                              }) => (
                                <Command.Item
                                  key={id}
                                  value={`${label}\u200b${id}`}
                                  keywords={keywords}
                                  onSelect={onSelect}
                                  className="group cursor-pointer rounded-lg p-0 text-sm data-[selected=true]:bg-text/5"
                                >
                                  {href ? (
                                    <Link
                                      to={href}
                                      label={
                                        parentLabel
                                          ? `${parentLabel}: ${label}`
                                          : label
                                      }
                                      color="text"
                                      variant="invisible-link"
                                      className="flex w-full items-center gap-3 px-3 py-2.5 font-normal text-text"
                                      onClick={(event) =>
                                        handleLinkClick(event, onSelect)
                                      }
                                    >
                                      {Icon && (
                                        <Icon className="size-4 shrink-0 text-neutral" />
                                      )}
                                      <span className="min-w-0 flex-1 truncate">
                                        {parentLabel && (
                                          <span className="text-neutral">
                                            {parentLabel} /{' '}
                                          </span>
                                        )}
                                        {label}
                                      </span>
                                      <ArrowRight className="size-4 shrink-0 text-neutral opacity-0 transition-opacity group-data-[selected=true]:opacity-100" />
                                    </Link>
                                  ) : (
                                    <span className="flex w-full items-center gap-3 px-3 py-2.5 text-text">
                                      {Icon && (
                                        <Icon className="size-4 shrink-0 text-neutral" />
                                      )}
                                      <span className="min-w-0 flex-1 truncate">
                                        {label}
                                      </span>
                                      <ArrowRight className="size-4 shrink-0 text-neutral opacity-0 transition-opacity group-data-[selected=true]:opacity-100" />
                                    </span>
                                  )}
                                </Command.Item>
                              )
                            )}
                        </div>
                      </Command.Group>
                    ))}
                  </Command.List>
                </div>
              </CommandRoot>
              <div className="flex shrink-0 items-center gap-4 border-t border-neutral/20 px-4 py-2.5 text-xs text-neutral">
                <span className="flex items-center gap-1.5">
                  <kbd className="flex items-center gap-0.5 rounded-md border border-neutral/20 bg-text/5 px-1.5 py-0.5">
                    <ArrowUp className="size-3" />
                    <ArrowDown className="size-3" />
                  </kbd>
                  {content.navigate}
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="flex items-center rounded-md border border-neutral/20 bg-text/5 px-1.5 py-0.5">
                    <CornerDownLeft className="size-3" />
                  </kbd>
                  {content.select}
                </span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
