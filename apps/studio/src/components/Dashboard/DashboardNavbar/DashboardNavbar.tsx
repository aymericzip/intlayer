import {
  useSession,
  getSessionApplicationURL,
} from '@intlayer/design-system/api';
import { Button, buttonVariants } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  ChevronRight,
  ExternalLink,
  Ellipsis as MoreHorizontal,
} from '@intlayer/design-system/icons';
import { MaxHeightSmoother } from '@intlayer/design-system/max-height-smoother';
import { Burger } from '@intlayer/design-system/navbar';
import { PopoverStatic } from '@intlayer/design-system/popover';
import {
  App_Dashboard_Collections_Path,
  App_Dashboard_Dictionaries_Path,
  App_Dashboard_Translate_Path,
  App_Dashboard_Variants_Path,
  App_Home_Path,
} from '@intlayer/design-system/routes';
import { AppBrand } from '@intlayer/design-system/studio';
import { cn } from '@intlayer/design-system/utils';
import { useLocation } from '@tanstack/react-router';
import { getPathWithoutLocale } from 'intlayer';
import { type FC, lazy, Suspense, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { GlobalSearch, type GlobalSearchPage } from '#components/GlobalSearch';
import { Link } from '#components/Link/Link';
import { useDashboardSidebar } from '#hooks/useDashboardSidebar';
import {
  filterItems,
  flattenItems,
  getCleanPath,
  iconMap,
  type SidebarNavigationItem,
} from '../DashboardSidebar/DashboardSidebar';
import { SidebarBackButton } from '../DashboardSidebar/SidebarBackButton';
import { SidebarSettings } from '../DashboardSidebar/SidebarSettings';
import { DashboardNavbarProfile } from './DashboardNavbarProfile';
import { EnvironmentDropdown } from './EnvironmentDropdown';
import { OrganizationDropdown } from './OrganizationDropdown';
import { ProjectDropdown } from './ProjectDropdown';

const TranslationStatusAside = lazy(() =>
  import('#components/TranslationStatusAside').then((m) => ({
    default: m.TranslationStatusAside,
  }))
);
const UsageQuotaDropdown = lazy(() =>
  import('#components/UsageQuota/UsageQuotaDropdown').then((module) => ({
    default: module.UsageQuotaDropdown,
  }))
);
const DashboardChatBot = lazy(() =>
  import('#components/Dashboard/DashboardChatBot').then((m) => ({
    default: m.DashboardChatBot,
  }))
);
const VisualEditorDrawer = lazy(() =>
  import('#components/Dashboard/Editor/VisualEditorDrawer').then((m) => ({
    default: m.VisualEditorDrawer,
  }))
);

const VISIT_WEBSITE_POPOVER_ID = 'visit-website';

export type DashboardNavbarProps = {
  items?: SidebarNavigationItem[];
  /** Parents whose children are searchable even when not in `items`. */
  settingsPages?: SidebarNavigationItem[];
};

export const DashboardNavbar: FC<DashboardNavbarProps> = ({
  items = [],
  settingsPages = [],
}) => {
  const content = useIntlayer('dashboard-navbar1');

  const { session } = useSession();
  const { organization, project, roles } = session ?? {};
  const hasSeveralEnvironments = (project?.environments?.length ?? 0) > 1;
  const applicationURL = getSessionApplicationURL(session);
  const { isCollapsed } = useDashboardSidebar();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBreadcrumbOpen, setIsBreadcrumbOpen] = useState(false);
  const { pathname } = useLocation();

  const isSuperAdmin =
    roles?.some((role: string) => role.toLowerCase() === 'admin') ?? false;

  const filteredNavItems = filterItems(items, {
    hasOrganization: !!organization,
    hasProject: !!project,
    isSuperAdmin,
  });

  const flatNavItems = flattenItems(filteredNavItems);

  const cleanPath = getCleanPath(getPathWithoutLocale(pathname));
  let activeKey = cleanPath;
  let maxLevel = -1;

  for (const item of flatNavItems) {
    if (item.href && getCleanPath(item.href) === cleanPath) {
      if (item.level > maxLevel) {
        maxLevel = item.level;
        activeKey = item.key;
      }
    }
  }

  const toSearchPage = (
    { key, title, href, icon }: SidebarNavigationItem,
    parentTitle?: string
  ): GlobalSearchPage[] =>
    href
      ? [
          {
            key,
            title,
            href,
            Icon: icon ? iconMap[icon] : undefined,
            parentTitle,
          },
        ]
      : [];

  const settingsSearchPages = settingsPages.flatMap(({ title, items = [] }) =>
    items.flatMap((item) => toSearchPage(item, title))
  );
  const settingsKeys = new Set(settingsSearchPages.map(({ key }) => key));

  const searchPages = [
    ...flatNavItems
      .filter(({ key }) => !settingsKeys.has(key))
      .flatMap((item) => toSearchPage(item)),
    ...settingsSearchPages,
  ];

  const isEditorDrawerVisible =
    getPathWithoutLocale(pathname).startsWith(App_Dashboard_Translate_Path) ||
    getPathWithoutLocale(pathname).startsWith(
      App_Dashboard_Dictionaries_Path
    ) ||
    getPathWithoutLocale(pathname).startsWith(App_Dashboard_Collections_Path) ||
    getPathWithoutLocale(pathname).startsWith(App_Dashboard_Variants_Path);

  return (
    <header className="sticky top-0 z-50 flex w-full shrink-0 flex-col border-b border-neutral/20 bg-background/95 backdrop-blur">
      <span className="sr-only">{content.bannerAriaLabel.value}</span>
      <div className="flex h-16 w-full items-center">
        <div
          className={cn(
            'flex min-w-0 shrink-0 items-center gap-2 px-4 transition-all duration-300 md:h-full md:gap-3 md:border-e md:border-neutral/20',
            isCollapsed ? 'md:w-16 md:justify-center md:px-0' : 'md:w-80'
          )}
        >
          <Link
            to={App_Home_Path}
            label={content.dashboard.value}
            color="text"
            className="shrink-0 hover:no-underline"
          >
            <AppBrand
              name={isCollapsed ? undefined : content.studioTitle.value}
            />
          </Link>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 px-3 md:gap-4 md:px-4">
          {(organization || project) && (
            <div className="relative md:hidden">
              {isBreadcrumbOpen && (
                <button
                  type="button"
                  className="fixed inset-0 z-40 cursor-default appearance-none border-none bg-transparent"
                  tabIndex={0}
                  onClick={() => setIsBreadcrumbOpen(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setIsBreadcrumbOpen(false);
                    }
                  }}
                  aria-label={content.closeBreadcrumb.value}
                />
              )}
              <Button
                Icon={MoreHorizontal}
                variant="hoverable"
                color="text"
                size="icon-sm"
                label={content.organizationAndProject.value}
                onClick={() => setIsBreadcrumbOpen((prev) => !prev)}
              />
              {isBreadcrumbOpen && (
                <div className="absolute inset-s-0 top-[calc(100%+0.5rem)] z-50 min-w-max">
                  <Container
                    className="flex min-h-20 min-w-20 flex-col gap-2 p-2"
                    roundedSize="xl"
                    transparency="sm"
                  >
                    {organization && <OrganizationDropdown />}
                    {project && <ProjectDropdown />}
                    {project && <EnvironmentDropdown />}
                  </Container>
                </div>
              )}
            </div>
          )}
          <div className="hidden min-w-0 items-center gap-1 md:flex">
            {organization && <OrganizationDropdown />}
            {project && (
              <>
                {organization && (
                  <ChevronRight className="size-3.5 shrink-0 text-neutral/60" />
                )}
                <ProjectDropdown />
                {hasSeveralEnvironments && (
                  <>
                    <span className="mx-1 h-4 w-px shrink-0 bg-neutral/20" />
                    <EnvironmentDropdown />
                  </>
                )}
              </>
            )}
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-2 px-4 md:shrink-0 md:gap-3">
          {applicationURL && (
            <PopoverStatic identifier={VISIT_WEBSITE_POPOVER_ID}>
              <a
                href={applicationURL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={content.visitWebsite.value}
                className={buttonVariants({
                  variant: 'outline-subtle',
                  size: 'custom',
                  roundedSize: 'sm',
                  className: 'h-9 gap-2 text-sm max-md:w-9 md:px-3',
                })}
              >
                <ExternalLink className="size-4 shrink-0" />
                <span className="hidden text-nowrap md:inline">
                  {content.visit}
                </span>
              </a>
              <PopoverStatic.Detail
                identifier={VISIT_WEBSITE_POPOVER_ID}
                xAlign="end"
              >
                <span className="block px-4 py-2 text-sm text-nowrap text-text">
                  {content.visitWebsite}
                </span>
              </PopoverStatic.Detail>
            </PopoverStatic>
          )}
          <GlobalSearch pages={searchPages} />
          <div className="flex items-center gap-1">
            {organization && (
              <Suspense fallback={null}>
                <UsageQuotaDropdown />
              </Suspense>
            )}
            {project && isEditorDrawerVisible && (
              <Suspense fallback={<div className="size-7" />}>
                <VisualEditorDrawer />
              </Suspense>
            )}
            {project?.autoFill && (
              <Suspense fallback={<div className="size-7" />}>
                <TranslationStatusAside />
              </Suspense>
            )}
            <Suspense fallback={<div className="size-7" />}>
              <DashboardChatBot />
            </Suspense>
          </div>

          <Burger
            isActive={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="me-0 md:hidden"
          />
        </div>
      </div>

      <nav
        aria-label={content.mobileNavAriaLabel.value}
        className="fixed inset-s-0 top-16 flex w-full flex-col gap-2 md:hidden"
      >
        <MaxHeightSmoother isHidden={!isMenuOpen}>
          <Container
            className="h-screen w-full bg-background px-10 pt-10"
            roundedSize="none"
            transparency="full"
          >
            {(organization || project) && (
              <div className="mb-2 flex items-center justify-between gap-2">
                <SidebarBackButton />
                {project && <SidebarSettings />}
              </div>
            )}
            {flatNavItems.map((item) => {
              const IconComponent = item.icon
                ? (iconMap[item.icon] ?? null)
                : null;
              const isChild = item.level > 0;

              return (
                <Link
                  key={item.key}
                  onClick={() => setIsMenuOpen(false)}
                  to={item.href ?? '#'}
                  label={item.label}
                  color="text"
                  variant="invisible-link"
                  preload="viewport"
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-text/5',
                    activeKey === item.key && 'bg-text/10 font-bold',
                    isChild && 'ps-10',
                    item.tone === 'danger' && 'text-error'
                  )}
                  aria-current={activeKey === item.key ? 'page' : undefined}
                >
                  {IconComponent && (
                    <IconComponent className="size-5 shrink-0" />
                  )}
                  <span>{item.title}</span>
                </Link>
              );
            })}
            <div className="mt-8 border-t border-neutral/20 pt-4">
              <DashboardNavbarProfile />
            </div>
          </Container>
        </MaxHeightSmoother>
      </nav>
    </header>
  );
};
