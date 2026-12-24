import { Avatar } from '@intlayer/design-system/avatar';
import { Logo } from '@intlayer/design-system/logo';
import { cn } from '@intlayer/design-system/utils';
import {
  ArrowLeft,
  BarChart3,
  Book,
  Building2,
  ChevronRight,
  CreditCard,
  Database,
  Flag,
  FlaskConical,
  FolderKanban,
  GitBranch,
  Globe,
  Image,
  KeyRound,
  LayoutDashboard,
  Lock,
  type LucideIcon,
  Mail,
  PenTool,
  ScanLine,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tags,
  TriangleAlert,
  Users,
} from 'lucide-react';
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
import { RepositoryPage } from './pages/RepositoryPage';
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

const SECTION_ICONS: Record<ProjectSection | OrganizationSection, LucideIcon> =
  {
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
  | 'scanner'
  | 'analytics'
  | 'project'
  | 'organization';

type NavigationItem = {
  label: NavigationLabel;
  Icon: LucideIcon;
  /** Missing for the pages that are only listed. */
  page?: GuidePage;
};

/** Same groups and order as the sidebar of Studio. */
const NAVIGATION: readonly {
  group?: 'content' | 'insights' | 'settings';
  items: readonly NavigationItem[];
}[] = [
  { items: [{ label: 'overview', Icon: LayoutDashboard, page: 'overview' }] },
  {
    group: 'content',
    items: [
      { label: 'editor', Icon: PenTool },
      { label: 'translate', Icon: Globe },
      { label: 'dictionaries', Icon: Book, page: 'dictionary' },
      { label: 'tags', Icon: Tags },
      { label: 'assets', Icon: Image },
      { label: 'database', Icon: Database, page: 'database' },
      { label: 'flags', Icon: Flag },
      { label: 'experiments', Icon: FlaskConical },
    ],
  },
  {
    group: 'insights',
    items: [
      { label: 'scanner', Icon: ScanLine },
      { label: 'analytics', Icon: BarChart3, page: 'analytics' },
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

type NavigationEntryProps = {
  Icon: LucideIcon;
  label: ReactNode;
  isActive: boolean;
  isNested?: boolean;
  onOpen?: () => void;
};

const NavigationEntry: FC<NavigationEntryProps> = ({
  Icon,
  label,
  isActive,
  isNested = false,
  onOpen,
}) => {
  const className = cn(
    'flex h-5.75 shrink-0 items-center gap-2 rounded-md px-2 text-start text-xs whitespace-nowrap',
    isNested && 'md:ms-3',
    isActive ? 'bg-text/10 font-medium' : 'text-foreground/80'
  );
  const children = (
    <>
      <Icon className="size-3.5 shrink-0" />
      <span className="truncate">{label}</span>
    </>
  );

  return onOpen ? (
    <button
      type="button"
      aria-current={isActive ? 'page' : undefined}
      onClick={onOpen}
      className={cn(
        className,
        'cursor-pointer transition-colors hover:bg-text/10'
      )}
    >
      {children}
    </button>
  ) : (
    <span className={cn(className, 'opacity-50')}>{children}</span>
  );
};

type GuideWindowProps = {
  /** Page shown first. */
  initialPage: GuidePage;
};

/**
 * Studio rebuilt in HTML with sample data, with its address and its sidebar:
 * a guide shows where a page is, then the visitor can try it. Laid out at a
 * fixed size and scaled to its container, like the window of the landing pages.
 */
export const GuideWindow: FC<GuideWindowProps> = ({ initialPage }) => {
  const content = useIntlayer('studio-guide');
  const { demoLabel } = useIntlayer('studio-story-ui');
  const { navigation, groups, sections, titles } = content;
  const [page, setPage] = useState(initialPage);
  const [projectName, setProjectName] = useState('Storefront');
  const [organizationName, setOrganizationName] = useState('Acme');
  const [dialogContainer, setDialogContainer] = useState<HTMLElement | null>(
    null
  );
  const scrollerRef = useRef<HTMLDivElement>(null);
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
    if (overflow > 0) scroller.scrollTop = overflow + 24;
  }, [page]);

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
    'projects#members': () => <MembersPage scope="project" />,
    'projects#access-keys': () => <AccessKeysPage />,
    'projects#configuration': () => <ConfigurationPage />,
    'projects#ai': () => <AutoFillPage />,
    'projects#repository': () => <RepositoryPage />,
    'projects#usage': () => <UsagePage />,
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
    'organization#members': () => <MembersPage scope="organization" />,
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

  const renderSections = (isNested: boolean) =>
    sectionPages.map((sectionPage) => {
      const section = getSection(sectionPage);

      return (
        <Fragment key={sectionPage}>
          {sectionPage === 'organization#danger-zone' && (
            <>
              <NavigationEntry
                Icon={ShieldCheck}
                label={sections.security}
                isActive={false}
                isNested={isNested}
              />
              <NavigationEntry
                Icon={Mail}
                label={sections.email}
                isActive={false}
                isNested={isNested}
              />
            </>
          )}
          <NavigationEntry
            Icon={SECTION_ICONS[section]}
            label={sectionLabels[section]}
            isActive={sectionPage === page}
            isNested={isNested}
            onOpen={() => setPage(sectionPage)}
          />
        </Fragment>
      );
    });

  return (
    <div
      role="group"
      aria-label={demoLabel.value}
      className="@container relative aspect-4/5 w-full overflow-hidden rounded-xl border border-text/10 bg-background shadow-lg select-none [--studio-width:440px] md:aspect-880/690 md:rounded-2xl md:[--studio-width:880px]"
    >
      <div
        className="absolute top-0 left-0 flex aspect-4/5 w-(--studio-width) origin-top-left flex-col text-sm leading-normal text-foreground md:aspect-880/690"
        style={{ transform: 'scale(tan(atan2(100cqw, var(--studio-width))))' }}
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
        <header className="flex h-11 shrink-0 items-center gap-3 border-b border-neutral/20 px-4">
          <Logo className="size-4 shrink-0" />
          <Highlighted
            id="projects"
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            {organizationName}
            <ChevronRight className="size-3 rtl:rotate-180" />
            <span className="font-medium text-foreground">{projectName}</span>
          </Highlighted>
          <button
            type="button"
            aria-label={titles.profile.value}
            onClick={() => setPage('profile')}
            className="ms-auto cursor-pointer rounded-full md:hidden"
          >
            <Avatar fullname={userName} size="sm" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1">
          <nav
            aria-label={navigation.label.value}
            className="hidden w-48 shrink-0 [scrollbar-width:none] flex-col gap-0.5 overflow-y-auto border-e border-neutral/20 px-2 py-2 md:flex"
          >
            <span className="flex h-5.75 shrink-0 items-center gap-2 px-2 text-xs text-muted-foreground">
              <ArrowLeft className="size-3 shrink-0 rtl:rotate-180" />
              <span className="truncate">{navigation.backToAllProjects}</span>
            </span>
            {NAVIGATION.map(({ group, items }) => (
              <div key={group ?? 'overview'} className="flex flex-col">
                {group && (
                  <span className="mt-1.5 px-2 text-[0.625rem] text-muted-foreground">
                    {groups[group]}
                  </span>
                )}
                {items.map(({ label, Icon, page: itemPage }) => {
                  const isOpen =
                    itemPage !== undefined && sectionPages.includes(itemPage);

                  return (
                    <div key={label} className="flex flex-col">
                      <NavigationEntry
                        Icon={Icon}
                        label={navigation[label]}
                        isActive={itemPage === page && !isOpen}
                        onOpen={itemPage && (() => setPage(itemPage))}
                      />
                      {isOpen && renderSections(true)}
                    </div>
                  );
                })}
              </div>
            ))}
            <Highlighted id="account" className="mt-auto">
              <button
                type="button"
                aria-label={titles.profile.value}
                aria-current={page === 'profile' ? 'page' : undefined}
                onClick={() => setPage('profile')}
                className={cn(
                  'flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-xs transition-colors hover:bg-text/10',
                  page === 'profile' && 'bg-text/10'
                )}
              >
                <Avatar fullname={userName} size="sm" />
                <span className="truncate" dir="ltr">
                  {userEmail}
                </span>
              </button>
            </Highlighted>
          </nav>

          <div className="flex min-w-0 flex-1 flex-col">
            <span className="flex h-12 shrink-0 items-center border-b border-neutral/20 px-4 text-lg font-medium md:px-6">
              {getTitle()}
            </span>
            {sectionPages.length > 0 && (
              <nav
                aria-label={sections.general.value}
                className="flex shrink-0 [scrollbar-width:none] gap-1 overflow-x-auto border-b border-neutral/20 p-2 md:hidden"
              >
                {renderSections(false)}
              </nav>
            )}
            <div
              ref={scrollerRef}
              // Another page starts from its own sample
              key={page}
              className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 md:px-6"
            >
              <DialogContainerContext.Provider value={dialogContainer}>
                {pages[page]()}
              </DialogContainerContext.Provider>
            </div>
          </div>
        </div>
        <div ref={setDialogContainer} className="contents" />
      </div>
    </div>
  );
};
