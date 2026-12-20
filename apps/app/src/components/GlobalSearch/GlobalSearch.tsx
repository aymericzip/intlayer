import {
  useGetDatabaseTables,
  useGetDictionaries,
  useGetTags,
} from '@intlayer/design-system/api';
import { Command, CommandRoot } from '@intlayer/design-system/command';
import { Modal } from '@intlayer/design-system/modal';
import {
  App_Dashboard_Dictionaries_Path,
  getAppDatabaseTableRoute,
} from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import {
  FileText,
  type LucideIcon,
  Monitor,
  Moon,
  Search,
  Sun,
  Table2,
  Tag,
} from 'lucide-react';
import {
  type FC,
  type MouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTheme } from '#/providers/ThemeProvider';
import { Link } from '#components/Link/Link';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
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
  Icon?: LucideIcon;
};

export type GlobalSearchProps = {
  /** Navigation pages available to the user. */
  pages: readonly GlobalSearchPage[];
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
export const GlobalSearch: FC<GlobalSearchProps> = ({ pages }) => {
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

  // The modal portal is still `visibility: hidden` when `autoFocus` fires on
  // mount, so the focus call is ignored. Retry until the input is focusable.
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

  // Lists are fetched on first open only.
  const { data: dictionariesResponse } = useGetDictionaries(
    { pageSize: 1000 },
    { enabled: isOpen }
  );
  const { data: tagsResponse } = useGetTags(
    { pageSize: 1000 },
    { enabled: isOpen }
  );

  const { data: tablesResponse } = useGetDatabaseTables({ enabled: isOpen });

  const items = useMemo<GlobalSearchItem[]>(() => {
    const select = (onSelect: () => void) => () => {
      closeSearch();
      onSelect();
    };

    return [
      ...pages.map(({ key, title, href, Icon }): GlobalSearchItem => ({
        id: `page:${key}`,
        group: 'pages',
        label: title,
        Icon,
        href,
        onSelect: select(() => navigate({ to: href })),
      })),
      ...(dictionariesResponse?.data ?? []).map(
        ({ key }): GlobalSearchItem => ({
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
        })
      ),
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

  /** Plain clicks go through the item selection; modified clicks open natively. */
  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.button !== 0
    ) {
      event.stopPropagation();
      return;
    }
    event.preventDefault();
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
        className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-text/10 bg-text/5 ps-3 pe-1.5 text-sm text-text/60 transition-colors hover:bg-text/10 md:min-w-48"
      >
        <Search className="size-4 shrink-0" />
        <span className="hidden flex-1 text-start md:inline">
          {content.triggerText}
        </span>
        <kbd className="hidden rounded-md border border-text/10 px-2 py-0.5 font-sans text-xs md:inline">
          ⌘ K
        </kbd>
      </button>

      <Modal
        isOpen={isOpen}
        onClose={closeSearch}
        size="lg"
        roundedSize="2xl"
        border
        borderColor="neutral"
        className="h-[70vh] max-w-2xl border-neutral/30"
      >
        {isOpen && (
          <CommandRoot className="min-h-0 flex-1 gap-2 px-5 pt-6 pb-0">
            <Command.Input
              ref={inputRef}
              value={search}
              onValueChange={setSearch}
              placeholder={content.placeholder.value}
              className="flex-none"
            />
            <ScrollFade className="min-h-0 flex-1 scroll-py-11">
              <Command.List className="max-h-none overflow-visible pb-10">
                <Command.Empty className="text-neutral">
                  {content.empty}
                </Command.Empty>
                {GLOBAL_SEARCH_GROUPS.map((group) => (
                  <Command.Group key={group} heading={groupHeadings[group]}>
                    {results
                      .filter((item) => item.group === group)
                      .map(({ id, label, keywords, Icon, href, onSelect }) => (
                        <Command.Item
                          key={id}
                          value={`${label}\u200b${id}`}
                          keywords={keywords}
                          onSelect={onSelect}
                          className="cursor-pointer rounded-xl p-0"
                        >
                          {href ? (
                            <Link
                              to={href}
                              label={label}
                              color="text"
                              variant="invisible-link"
                              className="flex w-full items-center gap-2 px-3 py-2 font-medium"
                              onClick={handleLinkClick}
                            >
                              {Icon && <Icon className="size-4 shrink-0" />}
                              {label}
                            </Link>
                          ) : (
                            <span className="flex w-full items-center gap-2 px-3 py-2">
                              {Icon && <Icon className="size-4 shrink-0" />}
                              {label}
                            </span>
                          )}
                        </Command.Item>
                      ))}
                  </Command.Group>
                ))}
              </Command.List>
            </ScrollFade>
          </CommandRoot>
        )}
      </Modal>
    </>
  );
};
