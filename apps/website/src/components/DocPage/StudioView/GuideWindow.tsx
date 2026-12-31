import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import {
  ArrowLeft,
  ChartColumn as BarChart3,
  Book,
  Building2,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CreditCard,
  Database,
  ExternalLink,
  Flag,
  FlaskConical,
  FolderKanban,
  GitBranch,
  Globe,
  Image,
  KeyRound,
  LayoutDashboard,
  Lock,
  type IconComponent,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  ScanLine,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  SquareCode,
  SquareMousePointer,
  Tags,
  TriangleAlert,
  Users,
} from '@intlayer/design-system/icons';
import {
  App_Dashboard_Assets_Path,
  App_Dashboard_Editor_Path,
  App_Dashboard_Experiments_Path,
  App_Dashboard_Flags_Path,
  App_Dashboard_IDE_Path,
  App_Dashboard_Organization_Path,
  App_Dashboard_Projects_Path,
  App_Dashboard_Scanner_Path,
  App_Dashboard_Tags_Path,
  App_Dashboard_Translate_Path,
  Studio_Origin,
} from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import {
  AppBrand,
  EntityLogo,
  getSidebarItemClassName,
  getSidebarItemStyle,
  PageTitle,
  SETTINGS_WIDTH_CLASS_NAME,
  SettingsCard,
  SidebarHeading,
  SidebarItemContent,
  SidebarTreeConnector,
} from '@intlayer/design-system/studio';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import {
  type FC,
  Fragment,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { DialogContainerContext } from './ConfirmationDialog';
import { Highlighted } from './Highlighted';
import { AccessKeysPage } from './pages/AccessKeysPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AutoFillPage } from './pages/AutoFillPage';
import { ConfigurationPage } from './pages/ConfigurationPage';
import { DangerZone } from './pages/DangerZone';
import { DatabasePage } from './pages/DatabasePage';
import { DictionaryPage } from './pages/DictionaryPage';
import { EnvironmentsCard } from './pages/EnvironmentsCard';
import { MembersPage } from './pages/MembersPage';
import { NameForm } from './pages/NameForm';
import { OverviewPage } from './pages/OverviewPage';
import { PlanPage } from './pages/PlanPage';
import { ProfilePage } from './pages/ProfilePage';
import {
  type RepositoryProvider,
  RepositoryPage,
} from './pages/RepositoryPage';
import { OrganizationBanner, ProjectBanner } from './pages/SettingsBanners';
import { UsagePage } from './pages/UsagePage';
import { ORGANIZATION_MEMBERS } from './sampleMembers';
import {
  getDisplayedUrl,
  type GuidePage,
  ORGANIZATION_SECTIONS,
  type OrganizationSection,
  PROJECT_SECTIONS,
  type ProjectSection,
} from './studioPages';

const SECTION_ICONS: Record<
  ProjectSection | OrganizationSection,
  IconComponent
> = {
  general: Settings,
  members: Users,
  'access-keys': KeyRound,
  configuration: SlidersHorizontal,
  ai: Sparkles,
  repository: GitBranch,
  usage: BarChart3,
  plan: CreditCard,
  'danger-zone': TriangleAlert,
};

type NavigationLabel =
  | 'overview'
  | 'editor'
  | 'translate'
  | 'dictionaries'
  | 'assets'
  | 'tags'
  | 'database'
  | 'flags'
  | 'experiments'
  | 'ide'
  | 'scanner'
  | 'analytics'
  | 'project'
  | 'organization';

type NavigationItem = {
  label: NavigationLabel;
  Icon: IconComponent;
} & (
  | { page: GuidePage }
  /** Page that is not rebuilt here: opens the real one. */
  | { path: string }
);

/** Same groups and order as the sidebar of Studio. */
const NAVIGATION: readonly {
  group?: 'content' | 'development' | 'insights' | 'settings';
  items: readonly NavigationItem[];
}[] = [
  { items: [{ label: 'overview', Icon: LayoutDashboard, page: 'overview' }] },
  {
    group: 'content',
    items: [
      {
        label: 'editor',
        Icon: SquareMousePointer,
        path: App_Dashboard_Editor_Path,
      },
      { label: 'dictionaries', Icon: Book, page: 'dictionary' },
      { label: 'tags', Icon: Tags, path: App_Dashboard_Tags_Path },
      { label: 'translate', Icon: Globe, path: App_Dashboard_Translate_Path },
      { label: 'assets', Icon: Image, path: App_Dashboard_Assets_Path },
      { label: 'database', Icon: Database, page: 'database' },
    ],
  },
  {
    group: 'development',
    items: [
      { label: 'flags', Icon: Flag, path: App_Dashboard_Flags_Path },
      { label: 'ide', Icon: SquareCode, path: App_Dashboard_IDE_Path },
      { label: 'scanner', Icon: ScanLine, path: App_Dashboard_Scanner_Path },
    ],
  },
  {
    group: 'insights',
    items: [
      { label: 'analytics', Icon: BarChart3, page: 'analytics' },
      {
        label: 'experiments',
        Icon: FlaskConical,
        path: App_Dashboard_Experiments_Path,
      },
    ],
  },
  {
    group: 'settings',
    items: [
      { label: 'project', Icon: FolderKanban, page: 'projects#general' },
      {
        label: 'organization',
        Icon: Building2,
        page: 'organization#general',
      },
    ],
  },
];

/** Space left visible under the selected row, in pixels. */
const SIDEBAR_SCROLL_MARGIN = 96;

const PROJECT_PAGES = PROJECT_SECTIONS.map(
  (section) => `projects#${section}` as const
);
const ORGANIZATION_PAGES = ORGANIZATION_SECTIONS.map(
  (section) => `organization#${section}` as const
);

/** Pages listed under the open settings. */
const getSectionPages = (page: GuidePage): readonly GuidePage[] => {
  if (page.startsWith('projects#')) return PROJECT_PAGES;
  return page.startsWith('organization#') ? ORGANIZATION_PAGES : [];
};

const getSection = (page: GuidePage) =>
  page.split('#')[1] as ProjectSection | OrganizationSection;

type NavigationEntry = {
  id: string;
  Icon: IconComponent;
  label: ReactNode;
  level?: number;
  tone?: 'danger';
} & Pick<Partial<{ page: GuidePage; path: string }>, 'page' | 'path'>;

type GuideWindowProps = {
  /** Page shown first. */
  initialPage: GuidePage;
  /** Enlarged in a modal: laid out on a wider screen. */
  isExpanded?: boolean;
};

/**
 * Studio rebuilt in HTML with sample data, with its address and its sidebar:
 * a guide shows where a page is, then the visitor can try it. Laid out at a
 * fixed size and scaled to its container, like the window of the landing pages.
 */
export const GuideWindow: FC<GuideWindowProps> = ({
  initialPage,
  isExpanded = false,
}) => {
  const content = useIntlayer('studio-guide');
  const { demoLabel } = useIntlayer('studio-story-ui');
  const { navigation, groups, sections, titles } = content;
  const [page, setPage] = useState(initialPage);
  const [projectName, setProjectName] = useState('Storefront');
  const [organizationName, setOrganizationName] = useState('Acme');
  const [repositoryProvider, setRepositoryProvider] =
    useState<RepositoryProvider>();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [dialogContainer, setDialogContainer] = useState<HTMLElement | null>(
    null
  );
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<HTMLElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const sectionPages = getSectionPages(page);
  const [{ name: userName, email: userEmail }] = ORGANIZATION_MEMBERS;

  // Scrolls the window, never the article, to the control of the guide
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    scroller.scrollTop = 0;
    const control = scroller.querySelector('[data-highlighted]');
    if (!control) return;

    const scrollerBox = scroller.getBoundingClientRect();
    const scale = scrollerBox.height / scroller.offsetHeight || 1;
    const controlBox = control.getBoundingClientRect();
    const overflow = (controlBox.bottom - scrollerBox.bottom) / scale;
    const topOffset = (controlBox.top - scrollerBox.top) / scale;
    // Shows the whole control, or its start when it is taller than the window
    if (overflow > 0) {
      scroller.scrollTop = Math.min(overflow + 24, Math.max(0, topOffset - 24));
    }
  }, [page]);

  // Keeps the row of the open page in the scrolled part of the sidebar
  useEffect(() => {
    const sidebar = sidebarRef.current;
    const row = sidebar?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!sidebar || !row) return;

    const bottom = row.offsetTop + row.offsetHeight + SIDEBAR_SCROLL_MARGIN;
    if (
      bottom > sidebar.scrollTop + sidebar.clientHeight ||
      row.offsetTop < sidebar.scrollTop
    ) {
      sidebar.scrollTop = bottom - sidebar.clientHeight;
    }
  }, [page, isExpanded, isCollapsed]);

  // Same for the sections on phones, listed on one scrolled line
  useEffect(() => {
    const tabList = sectionsRef.current?.querySelector('[role="tablist"]');
    const tab = tabList?.querySelector('[aria-selected="true"]');
    if (!tabList?.clientWidth || !tab) return;

    const listBox = tabList.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();
    const scale = listBox.width / tabList.clientWidth;
    const offset =
      tabBox.left + tabBox.width / 2 - (listBox.left + listBox.width / 2);
    tabList.scrollBy({ left: offset / scale });
  }, [page, isExpanded]);

  const sectionLabels: Record<ProjectSection | OrganizationSection, ReactNode> =
    {
      general: sections.general,
      members: sections.members,
      'access-keys': sections.accessKeys,
      configuration: sections.configuration,
      ai: sections.ai,
      repository: sections.repository,
      usage: sections.usage,
      plan: sections.plan,
      'danger-zone': sections.dangerZone,
    };

  const pages: Record<GuidePage, () => ReactNode> = {
    overview: () => <OverviewPage />,
    dictionary: () => <DictionaryPage />,
    analytics: () => <AnalyticsPage />,
    database: () => <DatabasePage />,
    profile: () => <ProfilePage />,
    'projects#general': () => (
      <>
        <NameForm
          title={content.project.details.value}
          label={content.project.name.value}
          editLabel={content.project.edit.value}
          name={projectName}
          onRename={setProjectName}
        />
        <EnvironmentsCard />
      </>
    ),
    'projects#members': () => (
      <SettingsCard>
        <MembersPage scope="project" />
      </SettingsCard>
    ),
    'projects#access-keys': () => (
      <SettingsCard>
        <AccessKeysPage />
      </SettingsCard>
    ),
    'projects#configuration': () => (
      <SettingsCard>
        <ConfigurationPage />
      </SettingsCard>
    ),
    'projects#ai': () => (
      <SettingsCard>
        <AutoFillPage />
      </SettingsCard>
    ),
    'projects#repository': () => (
      <SettingsCard>
        <RepositoryPage
          connectedProvider={repositoryProvider}
          onConnect={setRepositoryProvider}
        />
      </SettingsCard>
    ),
    'projects#usage': () => (
      <SettingsCard>
        <UsagePage />
      </SettingsCard>
    ),
    'projects#danger-zone': () => (
      <DangerZone
        title={sections.dangerZone.value}
        description={content.project.deleteDescription.value}
        deleteLabel={content.project.delete.value}
      />
    ),
    'organization#general': () => (
      <NameForm
        title={content.organization.details.value}
        label={content.organization.name.value}
        editLabel={content.organization.edit.value}
        name={organizationName}
        onRename={setOrganizationName}
      />
    ),
    'organization#members': () => (
      <SettingsCard>
        <MembersPage scope="organization" />
      </SettingsCard>
    ),
    'organization#plan': () => <PlanPage />,
    'organization#danger-zone': () => (
      <DangerZone
        title={sections.dangerZone.value}
        description={content.organization.deleteDescription.value}
        deleteLabel={content.organization.delete.value}
      />
    ),
  };

  const getTitle = (): ReactNode => {
    if (page === 'overview') return navigation.overview;
    if (page === 'dictionary') return navigation.dictionaries;
    if (page === 'analytics') return navigation.analytics;
    if (page === 'database') return navigation.database;
    if (page === 'profile') return titles.profile;
    return page.startsWith('projects#') ? titles.project : titles.organization;
  };

  const getSectionEntry = (sectionPage: GuidePage): NavigationEntry => {
    const section = getSection(sectionPage);

    return {
      id: sectionPage,
      Icon: SECTION_ICONS[section],
      label: sectionLabels[section],
      page: sectionPage,
      level: 1,
      tone: section === 'danger-zone' ? 'danger' : undefined,
    };
  };

  const sectionEntries = sectionPages.flatMap(
    (sectionPage): NavigationEntry[] =>
      sectionPage === 'organization#danger-zone'
        ? [
            {
              id: 'security',
              Icon: ShieldCheck,
              label: sections.security,
              path: `${App_Dashboard_Organization_Path}#security`,
              level: 1,
            },
            {
              id: 'email',
              Icon: Mail,
              label: sections.email,
              path: `${App_Dashboard_Organization_Path}#email`,
              level: 1,
            },
            getSectionEntry(sectionPage),
          ]
        : [getSectionEntry(sectionPage)]
  );

  /** Row of the sidebar: opens a page of the window, or the real Studio. */
  const renderEntry = (
    {
      id,
      Icon,
      label,
      level = 0,
      tone,
      page: entryPage,
      path,
    }: NavigationEntry,
    isCompact: boolean
  ) => {
    const isActive = entryPage !== undefined && entryPage === page;
    const className = getSidebarItemClassName({
      tone,
      isCollapsed: isCompact,
      className: cn(
        'group/entry cursor-pointer text-sm transition-colors',
        isActive && 'font-medium text-text'
      ),
    });
    const style = isCompact ? undefined : getSidebarItemStyle(level);
    const children = isCompact ? (
      <Icon className="size-4 shrink-0" />
    ) : (
      <>
        {level > 0 && <SidebarTreeConnector level={level} />}
        <SidebarItemContent Icon={Icon}>{label}</SidebarItemContent>
        {path && (
          <ExternalLink
            aria-hidden
            className="size-3 shrink-0 opacity-0 transition-opacity group-hover/entry:opacity-60 group-focus-visible/entry:opacity-60"
          />
        )}
      </>
    );
    const name = isCompact ? String(label) : undefined;

    return entryPage ? (
      <button
        key={id}
        type="button"
        aria-label={name}
        title={name}
        className={className}
        style={style}
        onClick={() => setPage(entryPage)}
      >
        {children}
      </button>
    ) : (
      <a
        key={id}
        href={`${Studio_Origin}${path}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={name}
        title={name}
        className={className}
        style={style}
      >
        {children}
      </a>
    );
  };

  const sidebarTabs = NAVIGATION.flatMap(({ group, items }) => [
    ...(group
      ? [
          <div
            key={`group-${group}`}
            data-tab-skip
            className="mx-3 mt-4 w-[calc(100%-1.5rem)] self-stretch"
          >
            {!isCollapsed && <SidebarHeading>{groups[group]}</SidebarHeading>}
          </div>,
        ]
      : []),
    ...items.flatMap((item) => {
      const itemPage = 'page' in item ? item.page : undefined;
      const isOpen = itemPage !== undefined && sectionPages.includes(itemPage);
      const entry = {
        ...item,
        id: item.label,
        label: navigation[item.label],
      };

      return [
        renderEntry(entry, isCollapsed),
        ...(isOpen
          ? sectionEntries.map((section) => renderEntry(section, isCollapsed))
          : []),
      ];
    }),
  ]);

  /** The settings open on their first section, which is the selected row. */
  const selectedEntry =
    sectionPages.length > 0
      ? page
      : NAVIGATION.flatMap(({ items }) => items).find(
          (item) => 'page' in item && item.page === page
        )?.label;
  const sidebarWidth = isExpanded ? 'w-72' : 'w-56';

  return (
    <div
      role="group"
      aria-label={demoLabel.value}
      // The enlarged window takes the focus, rather than one of its fields
      {...(isExpanded && { 'data-autofocus': '', tabIndex: -1 })}
      className={cn(
        '@container relative w-full overflow-hidden bg-background outline-none select-none [--studio-width:440px]',
        isExpanded
          ? 'aspect-3/5 border-t border-text/10 md:aspect-1200/750 md:[--studio-width:1200px]'
          : 'aspect-4/5 rounded-xl border border-text/10 shadow-lg md:aspect-880/690 md:rounded-2xl md:[--studio-width:880px]'
      )}
    >
      <div
        className={cn(
          'studio-scale absolute top-0 left-0 flex w-(--studio-width) origin-top-left flex-col text-sm leading-normal text-foreground',
          isExpanded
            ? 'aspect-3/5 md:aspect-1200/750'
            : 'aspect-4/5 md:aspect-880/690'
        )}
      >
        <div className="flex h-9 shrink-0 items-center justify-center border-b border-neutral/20 bg-card px-4">
          <span
            dir="ltr"
            className="flex h-6 w-full max-w-md items-center justify-center gap-2 rounded-lg bg-text/5 px-3 font-mono text-xs"
          >
            <Lock className="size-3 shrink-0 text-muted-foreground" />
            <span className="truncate">{getDisplayedUrl(page)}</span>
          </span>
        </div>
        <header className="flex h-14 shrink-0 items-center border-b border-neutral/20">
          <span
            className={cn(
              'flex h-full shrink-0 items-center px-4 transition-[width] duration-300 motion-reduce:transition-none md:border-e md:border-neutral/20',
              isCollapsed
                ? 'md:w-16 md:justify-center md:px-0'
                : isExpanded
                  ? 'md:w-72'
                  : 'md:w-56'
            )}
          >
            <AppBrand name={isCollapsed ? undefined : 'Studio'} />
          </span>
          <Highlighted
            id="projects"
            className="flex min-w-0 items-center gap-1 md:ms-4"
          >
            {[
              {
                name: organizationName,
                target: 'organization#general' as const,
                className: 'max-md:hidden',
              },
              { name: projectName, target: 'projects#general' as const },
            ].map(({ name, target, className }, index) => (
              <Fragment key={target}>
                {index > 0 && (
                  <ChevronRight className="size-3.5 shrink-0 text-neutral/60 max-md:hidden rtl:rotate-180" />
                )}
                <Button
                  label={name}
                  variant="hoverable"
                  color="text"
                  size="custom"
                  IconRight={ChevronsUpDown}
                  iconClassName="ms-1 size-3.5 opacity-70"
                  className={cn(
                    'min-h-8 max-w-56 gap-1.5 rounded-lg! px-2! py-1! text-sm font-medium',
                    className
                  )}
                  onClick={() => setPage(target)}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <EntityLogo name={name} size="sm" />
                    <span className="truncate">{name}</span>
                  </span>
                </Button>
              </Fragment>
            ))}
          </Highlighted>
          <span
            aria-hidden
            className="ms-auto flex items-center gap-3 px-4 max-md:hidden"
          >
            <span className="flex h-9 items-center gap-2 rounded-lg border border-text/10 px-3 text-sm">
              <ExternalLink className="size-4 shrink-0" />
              {navigation.visit}
            </span>
            <span
              className={cn(
                'flex h-9 items-center gap-2 rounded-lg border border-text/10 ps-3 pe-1.5 text-sm text-text/60',
                isExpanded ? 'w-72' : 'w-44'
              )}
            >
              <Search className="size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">
                {navigation.search}
              </span>
              <kbd className="rounded-md border border-text/10 px-2 py-0.5 font-sans text-xs">
                <bdi dir="ltr">⌘ K</bdi>
              </kbd>
            </span>
          </span>
          <button
            type="button"
            aria-label={titles.profile.value}
            onClick={() => setPage('profile')}
            className="ms-auto me-4 cursor-pointer rounded-full md:hidden"
          >
            <Avatar fullname={userName} size="sm" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside
            className={cn(
              'hidden shrink-0 flex-col border-e border-neutral/20 p-2 transition-[width] duration-300 motion-reduce:transition-none md:flex',
              isCollapsed ? 'w-16' : sidebarWidth
            )}
          >
            <a
              href={`${Studio_Origin}${App_Dashboard_Projects_Path}`}
              target="_blank"
              rel="noopener noreferrer"
              title={navigation.backToAllProjects.value}
              className={cn(
                'flex h-9 shrink-0 items-center gap-3 rounded-lg px-4 text-sm font-medium text-text/80 transition-colors hover:bg-text/10',
                isCollapsed && 'justify-center px-0'
              )}
            >
              <ArrowLeft className="size-4 shrink-0 rtl:rotate-180" />
              <span className={cn('truncate', isCollapsed && 'sr-only')}>
                {navigation.backToAllProjects}
              </span>
            </a>
            <nav
              aria-label={navigation.label.value}
              className="flex min-h-0 flex-1 flex-col"
            >
              <ScrollFade ref={sidebarRef} className="-me-2 flex-1 pe-2">
                <TabSelector
                  // Measured on the rows it was mounted with
                  key={sidebarTabs.length}
                  tabs={sidebarTabs}
                  selectedChoice={selectedEntry ?? ''}
                  hoverable
                  color="text"
                  orientation="vertical"
                  className="mt-2 mb-6 h-auto! flex-col gap-1"
                />
              </ScrollFade>
            </nav>
            <div className="border-t border-text/10 py-2">
              <Button
                label={navigation.collapseLabel.value}
                Icon={isCollapsed ? PanelLeftOpen : PanelLeftClose}
                variant="hoverable"
                color="text"
                size={isCollapsed ? 'icon-lg' : 'md'}
                aria-expanded={!isCollapsed}
                className={cn(
                  'min-h-9.5 w-full text-text/80',
                  isCollapsed && 'justify-center! px-0!'
                )}
                onClick={() => setIsCollapsed(!isCollapsed)}
              >
                {!isCollapsed && (
                  <span className="ms-4 block w-full text-start">
                    {navigation.collapse}
                  </span>
                )}
              </Button>
            </div>
            <Highlighted
              id="account"
              className="flex h-12 shrink-0 items-center border-t border-text/10"
            >
              <button
                type="button"
                aria-label={titles.profile.value}
                aria-current={page === 'profile' ? 'page' : undefined}
                onClick={() => setPage('profile')}
                className={cn(
                  'flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-sm transition-colors hover:bg-text/10',
                  page === 'profile' && 'bg-text/10'
                )}
              >
                <Avatar fullname={userName} size="sm" />
                {!isCollapsed && (
                  <>
                    <bdi
                      dir="ltr"
                      className="min-w-0 flex-1 truncate text-start"
                    >
                      {userEmail}
                    </bdi>
                    <ChevronDown className="size-4 shrink-0" />
                  </>
                )}
              </button>
            </Highlighted>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <PageTitle
              // The article around the window has its own title
              as="div"
              className={isExpanded ? undefined : 'p-4 ps-6 text-2xl md:ps-6'}
            >
              {getTitle()}
            </PageTitle>
            {sectionPages.length > 0 && (
              <nav
                ref={sectionsRef}
                aria-label={navigation.label.value}
                className="shrink-0 border-b border-neutral/20 p-2 md:hidden"
              >
                <TabSelector
                  key={sectionPages.length}
                  tabs={sectionPages.map((sectionPage) => {
                    const { Icon, label, tone } = getSectionEntry(sectionPage);

                    return (
                      <button
                        key={sectionPage}
                        type="button"
                        onClick={() => setPage(sectionPage)}
                        className={cn(
                          'relative flex shrink-0 cursor-pointer items-center gap-3 rounded-lg px-4 py-2 text-start text-sm whitespace-nowrap',
                          tone === 'danger' ? 'text-error/80' : 'text-text/80'
                        )}
                      >
                        <Icon aria-hidden className="size-4 shrink-0" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                  selectedChoice={page}
                  hoverable
                  color="text"
                  className="gap-1 overflow-x-auto"
                />
              </nav>
            )}
            <div
              ref={scrollerRef}
              // Another page starts from its own sample
              key={page}
              className={cn(
                'min-h-0 flex-1 overflow-y-auto p-4 pb-8 md:p-6 md:pb-10',
                isExpanded && 'md:p-10 md:pb-20'
              )}
            >
              <div
                className={cn('flex flex-col gap-6', isExpanded && 'md:gap-8')}
              >
                <DialogContainerContext.Provider value={dialogContainer}>
                  {page.startsWith('projects#') && (
                    <ProjectBanner
                      name={projectName}
                      repositoryProvider={repositoryProvider}
                    />
                  )}
                  {page.startsWith('organization#') && (
                    <OrganizationBanner name={organizationName} />
                  )}
                  {sectionPages.length > 0 ? (
                    <section
                      className={cn(
                        SETTINGS_WIDTH_CLASS_NAME,
                        'flex flex-col gap-4'
                      )}
                    >
                      {pages[page]()}
                    </section>
                  ) : (
                    pages[page]()
                  )}
                </DialogContainerContext.Provider>
              </div>
            </div>
          </div>
        </div>
        <div ref={setDialogContainer} className="contents" />
      </div>
    </div>
  );
};
