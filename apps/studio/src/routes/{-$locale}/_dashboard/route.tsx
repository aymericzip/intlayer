import {
  useRefreshVisitedProject,
  useSession,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { X } from '@intlayer/design-system/icons';
import {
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
  App_Dashboard_Organization_Path,
  App_Dashboard_Projects_Path,
  App_Dashboard_Scanner_Path,
  App_Dashboard_Tags_Path,
  App_Dashboard_Translate_Path,
  App_Dashboard_Variants_Path,
  App_Home_Path,
  getAppDatabaseRecordRoute,
  getAppDatabaseTableRoute,
} from '@intlayer/design-system/routes';
import { cn, formatFieldLabel } from '@intlayer/design-system/utils';
import { WithResizer } from '@intlayer/design-system/with-resizer';
import {
  createFileRoute,
  Outlet,
  useLocation,
  useMatches,
} from '@tanstack/react-router';
import { getIntlayer, getPathWithoutLocale } from 'intlayer';
import { useEffect, useMemo, useRef } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { getRouteAccessRules } from '#components/Auth/AuthenticationBarrier/accessValidation';
import { AuthenticationBarrier } from '#components/Auth/AuthenticationBarrier/AuthenticationBarrier';
import { DashboardFooter } from '#components/Dashboard/DashboardFooter';
import { DashboardNavbar } from '#components/Dashboard/DashboardNavbar/DashboardNavbar';
import {
  DashboardSidebar,
  getCleanPath,
  type SidebarNavigationItem,
} from '#components/Dashboard/DashboardSidebar';
import { DashboardSkeleton } from '#components/Dashboard/DashboardSkeleton';
import { DemoBanner } from '#components/Dashboard/DemoBanner';
import { InstanceStatusBanner } from '#components/Dashboard/InstanceStatusBanner';
import { NavigationProgressBar } from '#components/Dashboard/NavigationProgressBar';
import {
  getAnalyticsSections,
  getSettingsSections,
  type SettingsScope,
  type SettingsSectionDefinition,
} from '#components/Dashboard/SettingsSectionLayout';
import { StarPromptBanner } from '#components/Dashboard/StarPromptBanner';
import { formatShortId } from '#components/Database/utils/shortId';
import { TranslationStatusBar } from '#components/TranslationStatusBar';
import {
  DashboardRightPanelId,
  setDashboardRightPanelContainer,
  useDashboardRightPanel,
} from '#hooks/useDashboardRightPanel';
import { useDatabaseRecordSidebar } from '#hooks/useDatabaseRecordSidebar';
import { useDatabaseSidebar } from '#hooks/useDatabaseSidebar';
import { useDictionarySidebar } from '#hooks/useDictionarySidebar';
import { useEditorPagesSidebar } from '#hooks/useEditorPagesSidebar';
import { useSidebarItemLabels } from '#hooks/useSidebarItemLabels';
import { useSidebarRootOrder } from '#hooks/useSidebarRootOrder';
import { useSidebarSections } from '#hooks/useSidebarSections';
import { useTagSidebar } from '#hooks/useTagSidebar';
import { useTeamDevice } from '#hooks/useTeamDevice';
import { notifyUrlHashChange } from '#hooks/useUrlHash';
import { validateAuth } from '#utils/auth';
import { getOgImageUrl } from '#utils/ogImage';
import {
  applyItemLabels,
  arrangeSidebarItems,
  getPinnedItemKey,
  type SidebarMoveResult,
} from '#utils/sidebarLayout';

/** Width (px) where the right panel stops shrinking while it is dragged. */
const RIGHT_PANEL_MIN_WIDTH = 280;
/** Width (px) under which dragging further closes the right panel. */
const RIGHT_PANEL_COLLAPSE_WIDTH = 200;

export const Route = createFileRoute('/{-$locale}/_dashboard')({
  /**
   * Single guard of the dashboard: a page declares what it needs in
   * `staticData.accessRule`. Pages without a rule only need a signed-in user,
   * which the barrier below checks (`/` opens the demo to visitors).
   */
  beforeLoad: ({ context, location, matches, params }): Promise<void> =>
    validateAuth({
      queryClient: context.queryClient,
      pathname: location.pathname,
      locale: params.locale,
      accessRules: getRouteAccessRules(matches),
    }),
  pendingComponent: DashboardSkeleton,
  component: DashboardLayout,
  loader: async ({ params }) => {
    const { locale } = params;

    return { content: await getIntlayer('dashboard-metadata', locale) };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale } = params;
    const { content } = loaderData;
    const siteUrl = import.meta.env.VITE_STUDIO_URL;
    const pageUrl = locale ? `${siteUrl}/${locale}` : siteUrl;
    const ogImage = getOgImageUrl({ title: content.metadata.title, locale });

    return {
      title: content.metadata.title,
      meta: [
        {
          name: 'description',
          content: content.metadata.description,
        },
        {
          name: 'keywords',
          content: content.metadata.keywords.join(', '),
        },
        { property: 'og:title', content: content.metadata.title },
        { property: 'og:description', content: content.metadata.description },
        { property: 'og:url', content: pageUrl },
        { property: 'og:image', content: ogImage },
        { name: 'twitter:image', content: ogImage },
        { name: 'twitter:title', content: content.metadata.title },
        {
          name: 'twitter:description',
          content: content.metadata.description,
        },
      ],
    };
  },
});

function DashboardLayout() {
  const { locale } = useLocale();
  const matches = useMatches();
  const { session, revalidateSession } = useSession();
  useRefreshVisitedProject();
  useTeamDevice();
  const databaseSidebar = useDatabaseSidebar();
  const databaseRecordSidebar = useDatabaseRecordSidebar();
  const { sidebarKeys, pinnedKeys, pin, unpin, removeRecent } =
    useDictionarySidebar();
  const { orders, saveMove } = useSidebarRootOrder();
  const { labels: itemLabels, renameItem } = useSidebarItemLabels();
  const {
    sidebarKeys: tagSidebarKeys,
    pinnedKeys: pinnedTagKeys,
    pin: pinTag,
    unpin: unpinTag,
    removeRecent: removeRecentTag,
    trackVisit: trackVisitTag,
  } = useTagSidebar();
  const {
    sidebarPaths: editorPageSidebarKeys,
    pinnedPaths: pinnedEditorPageKeys,
    pin: pinEditorPage,
    unpin: unpinEditorPage,
    removeRecent: removeRecentEditorPage,
  } = useEditorPagesSidebar();
  const {
    activePanel,
    open: openRightPanel,
    close: closeRightPanel,
  } = useDashboardRightPanel();
  /** Panel being resized, opened again if the drag that closed it comes back. */
  const resizedPanelRef = useRef<DashboardRightPanelId | null>(null);
  const { pathname, hash } = useLocation();
  const hasProject = !!session?.project;

  // The router pushes hashes without a `hashchange` event.
  useEffect(notifyUrlHashChange, [hash]);

  // Pick up a CLI configuration push when returning from the terminal.
  useEffect(() => {
    if (!hasProject) return;
    const refreshProject = () => void revalidateSession();
    window.addEventListener('focus', refreshProject);
    return () => window.removeEventListener('focus', refreshProject);
  }, [hasProject, revalidateSession]);

  const pathWithoutLocale = getPathWithoutLocale(pathname);
  const { sections: settingsSectionLabels } = useIntlayer(
    'settings-section-layout'
  );
  const tagDetailMatch = pathWithoutLocale.match(
    new RegExp(`^${App_Dashboard_Tags_Path}/(.+)$`)
  );
  const currentTagKey = tagDetailMatch?.[1] ?? null;

  // Tracked on navigation only: re-running when the project changes (new
  // `trackVisitTag` scope) would leak the previous project's tag into it.
  const lastTrackedTagKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!currentTagKey) {
      lastTrackedTagKeyRef.current = null;
      return;
    }

    if (lastTrackedTagKeyRef.current === currentTagKey) return;

    lastTrackedTagKeyRef.current = currentTagKey;
    trackVisitTag(currentTagKey);
  }, [currentTagKey, trackVisitTag]);

  const { sections } = useSidebarSections();
  const { navigation } = useIntlayer('dashboard-sidebar');
  const { footerLinks } = useIntlayer('dashboard-footer-content');

  const {
    translationStatus,
    aiAssistant,
    visualEditor,
    nodeEditor,
    dictionaryList,
    closePanel,
    mainContentAriaLabel,
    sidePanelAriaLabel,
  } = useIntlayer('dashboard-route');

  const PANEL_TITLES: Record<DashboardRightPanelId, string> = {
    [DashboardRightPanelId.TranslationStatus]: translationStatus.value,
    [DashboardRightPanelId.Chat]: aiAssistant.value,
    [DashboardRightPanelId.VisualEditor]: visualEditor.value,
    [DashboardRightPanelId.DictionaryEdition]: nodeEditor.value,
    [DashboardRightPanelId.DictionaryList]: dictionaryList.value,
  };

  const toSectionItem = (
    pageKey: string,
    path: string,
    { id, labelKey, icon, tone }: SettingsSectionDefinition
  ): SidebarNavigationItem => ({
    key: `${pageKey}-${id}`,
    href: `${path}#${id}`,
    icon,
    tone,
    label: settingsSectionLabels[labelKey].value,
    title: settingsSectionLabels[labelKey].value,
  });

  const isPageOpen = (path: string): boolean =>
    getCleanPath(pathWithoutLocale) === getCleanPath(path);

  /** Sections of a settings page, once its project or organization is set. */
  const getSettingsItems = (
    scope: SettingsScope,
    path: string
  ): SidebarNavigationItem[] | undefined => {
    if (!session?.[scope]) return undefined;

    return getSettingsSections(scope, session.roles).map((section) =>
      toSectionItem(scope, path, section)
    );
  };

  const settingsPages: SidebarNavigationItem[] = [
    {
      key: 'projects',
      href: App_Dashboard_Projects_Path,
      icon: 'FolderKanban',
      label: navigation.projects.label.value,
      title: hasProject
        ? navigation.project.title.value
        : navigation.projects.title.value,
      description: navigation.projects.description.value,
      items: getSettingsItems('project', App_Dashboard_Projects_Path),
    },
    {
      key: 'organization',
      href: App_Dashboard_Organization_Path,
      icon: 'Building2',
      label: navigation.organization.label.value,
      title: navigation.organization.title.value,
      description: navigation.organization.description.value,
      items: getSettingsItems('organization', App_Dashboard_Organization_Path),
    },
  ];

  const navigationItems: SidebarNavigationItem[] = [
    {
      key: 'overview',
      href: App_Home_Path,
      icon: 'LayoutDashboard',
      label: navigation.overview.label.value,
      title: navigation.overview.title.value,
      description: navigation.overview.description.value,
    },
    ...(sections.editor
      ? [
          {
            key: 'editor',
            href: App_Dashboard_Editor_Path,
            icon: 'SquareMousePointer',
            label: navigation.editor.label.value,
            title: navigation.editor.title.value,
            description: navigation.editor.description.value,
            items: editorPageSidebarKeys.map((path) => ({
              key: `editor-page-${path}`,
              href: `${App_Dashboard_Editor_Path}?path=${encodeURIComponent(path)}`,
              label: path,
              title: path,
            })),
          },
        ]
      : []),
    {
      key: 'content-group',
      href: App_Dashboard_Dictionaries_Path,
      icon: 'FileText',
      label: navigation.content.label.value,
      title: navigation.content.title.value,
      description: navigation.content.description.value,
      items: [
        ...(sections.dictionaries
          ? [
              {
                key: 'dictionaries',
                href: App_Dashboard_Dictionaries_Path,
                icon: 'Book',
                label: navigation.dictionaries.label.value,
                title: navigation.dictionaries.title.value,
                description: navigation.dictionaries.description.value,
                items: sidebarKeys.map((dictionaryKey) => ({
                  key: `dictionary-${dictionaryKey}`,
                  href: `${App_Dashboard_Dictionaries_Path}/${dictionaryKey}`,
                  label: formatFieldLabel(dictionaryKey),
                  title: formatFieldLabel(dictionaryKey),
                })),
              },
            ]
          : []),
        ...(sections.collections
          ? [
              {
                key: 'collections',
                href: App_Dashboard_Collections_Path,
                icon: 'Layers',
                label: navigation.collections.label.value,
                title: navigation.collections.title.value,
                description: navigation.collections.description.value,
              },
            ]
          : []),
        ...(sections.variants
          ? [
              {
                key: 'variants',
                href: App_Dashboard_Variants_Path,
                icon: 'Shapes',
                label: navigation.variants.label.value,
                title: navigation.variants.title.value,
                description: navigation.variants.description.value,
              },
            ]
          : []),
        ...(sections.tags
          ? [
              {
                key: 'tags',
                href: App_Dashboard_Tags_Path,
                icon: 'Tags',
                label: navigation.tags.label.value,
                title: navigation.tags.title.value,
                description: navigation.tags.description.value,
                items: tagSidebarKeys.map((tagKey) => ({
                  key: `tag-${tagKey}`,
                  href: `${App_Dashboard_Tags_Path}/${tagKey}`,
                  label: tagKey,
                  title: tagKey,
                })),
              },
            ]
          : []),
        ...(sections.translate
          ? [
              {
                key: 'translate',
                href: App_Dashboard_Translate_Path,
                icon: 'Globe',
                label: navigation.translate.label.value,
                title: navigation.translate.title.value,
                description: navigation.translate.description.value,
              },
            ]
          : []),
        ...(sections.glossary
          ? [
              {
                key: 'glossary',
                href: App_Dashboard_Glossary_Path,
                icon: 'BookText',
                label: navigation.glossary.label.value,
                title: navigation.glossary.title.value,
                description: navigation.glossary.description.value,
              },
            ]
          : []),
      ],
    },
    ...(sections.assets
      ? [
          {
            key: 'assets',
            href: App_Dashboard_Assets_Path,
            icon: 'Image',
            label: navigation.assets.label.value,
            title: navigation.assets.title.value,
            description: navigation.assets.description.value,
          },
        ]
      : []),
    ...(sections.database
      ? [
          {
            key: 'database',
            href: App_Dashboard_Database_Path,
            icon: 'Database',
            label: navigation.database.label.value,
            title: navigation.database.title.value,
            description: navigation.database.description.value,
            items: [
              ...databaseSidebar.sidebarEntries.map((name) => ({
                key: getPinnedItemKey('database', name),
                href: getAppDatabaseTableRoute(name),
                label: formatFieldLabel(name),
                title: formatFieldLabel(name),
              })),
              ...databaseRecordSidebar.pinnedEntries.map((entry) => {
                const [table, recordId] = entry.split('/');
                const title =
                  databaseRecordSidebar.titles[entry] ??
                  `${formatFieldLabel(table)} ${formatShortId(recordId)}`;

                return {
                  key: getPinnedItemKey('database-record', entry),
                  href: getAppDatabaseRecordRoute(table, recordId),
                  label: title,
                  title,
                };
              }),
            ],
          },
        ]
      : []),
    ...(sections.flags
      ? [
          {
            key: 'flags',
            href: App_Dashboard_Flags_Path,
            icon: 'Flag',
            label: navigation.flags.label.value,
            title: navigation.flags.title.value,
            description: navigation.flags.description.value,
          },
        ]
      : []),
    ...(sections.ide
      ? [
          {
            key: 'ide',
            href: App_Dashboard_IDE_Path,
            icon: 'SquareCode',
            label: navigation.ide.label.value,
            title: navigation.ide.title.value,
            description: navigation.ide.description.value,
          },
        ]
      : []),
    ...(sections.scanner
      ? [
          {
            key: 'scanner',
            href: App_Dashboard_Scanner_Path,
            icon: 'ScanLine',
            label: navigation.scanner.label.value,
            title: navigation.scanner.title.value,
            description: navigation.scanner.description.value,
          },
        ]
      : []),
    // Listed while open even when hidden: its sections are only linked here
    ...(sections.analytics || isPageOpen(App_Dashboard_Analytics_Path)
      ? [
          {
            key: 'analytics',
            href: App_Dashboard_Analytics_Path,
            icon: 'BarChart3',
            label: navigation.analytics.label.value,
            title: navigation.analytics.title.value,
            description: navigation.analytics.description.value,
            items:
              hasProject && isPageOpen(App_Dashboard_Analytics_Path)
                ? getAnalyticsSections(session.permissions).map((section) =>
                    toSectionItem(
                      'analytics',
                      App_Dashboard_Analytics_Path,
                      section
                    )
                  )
                : undefined,
          },
        ]
      : []),
    ...(sections.experiments
      ? [
          {
            key: 'experiments',
            href: App_Dashboard_Experiments_Path,
            icon: 'FlaskConical',
            label: navigation.experiments.label.value,
            title: navigation.experiments.title.value,
            description: navigation.experiments.description.value,
          },
        ]
      : []),
    // The sidebar lists the sections of the open settings page only
    ...settingsPages.map((page) => ({
      ...page,
      items: page.href && isPageOpen(page.href) ? page.items : undefined,
    })),
    {
      key: 'admin',
      href: App_Admin_Users_Path,
      icon: 'Shield',
      label: navigation.admin.label.value,
      title: navigation.admin.title.value,
      description: navigation.admin.description.value,
    },
  ];

  const pinnedItemKeys = useMemo(
    () =>
      new Set([
        ...databaseSidebar.pinnedEntries.map((key) =>
          getPinnedItemKey('database', key)
        ),
        ...databaseRecordSidebar.pinnedEntries.map((key) =>
          getPinnedItemKey('database-record', key)
        ),
        ...pinnedKeys.map((key) => getPinnedItemKey('dictionary', key)),
        ...pinnedTagKeys.map((key) => getPinnedItemKey('tag', key)),
        ...pinnedEditorPageKeys.map((key) =>
          getPinnedItemKey('editor-page', key)
        ),
      ]),
    [
      pinnedKeys,
      pinnedTagKeys,
      pinnedEditorPageKeys,
      databaseSidebar.pinnedEntries,
      databaseRecordSidebar.pinnedEntries,
    ]
  );

  const sidebarItems = applyItemLabels(
    arrangeSidebarItems(navigationItems, orders, pinnedItemKeys),
    itemLabels,
    pinnedItemKeys
  );

  const handleSidebarMoveResult = (move: SidebarMoveResult) => {
    if (move.pin) {
      const pinEntry = {
        database: databaseSidebar.pin,
        'database-record': databaseRecordSidebar.pin,
        dictionary: pin,
        tag: pinTag,
        'editor-page': pinEditorPage,
      }[move.pin.kind];
      pinEntry(move.pin.entry);
    }
    saveMove(move);
  };

  const formattedFooterLinks = footerLinks.map((el) => ({
    href: el.href.value,
    label: el.label.value,
    text: el.text.value,
  }));

  return (
    <AuthenticationBarrier
      accessRule={['authenticated', ...getRouteAccessRules(matches)]}
      locale={locale}
    >
      <div className="flex h-dvh max-h-dvh flex-col bg-background md:overflow-hidden">
        <NavigationProgressBar />
        <DemoBanner />
        <InstanceStatusBanner />
        <StarPromptBanner />
        <DashboardNavbar
          items={navigationItems}
          settingsPages={settingsPages}
        />
        <div className="relative flex min-h-0 w-full flex-1">
          <DashboardSidebar
            items={sidebarItems}
            pinnedItemKeys={pinnedItemKeys}
            databaseSidebar={databaseSidebar}
            databaseRecordSidebar={databaseRecordSidebar}
            onMoveResult={handleSidebarMoveResult}
            onRenameItem={renameItem}
            onPinDictionary={pin}
            onUnpinDictionary={unpin}
            onRemoveDictionary={removeRecent}
            pinnedDictionaryKeys={pinnedKeys}
            onPinTag={pinTag}
            onUnpinTag={unpinTag}
            onRemoveTag={removeRecentTag}
            pinnedTagKeys={pinnedTagKeys}
            onPinEditorPage={pinEditorPage}
            onUnpinEditorPage={unpinEditorPage}
            onRemoveEditorPage={removeRecentEditorPage}
            pinnedEditorPageKeys={pinnedEditorPageKeys}
          />
          <main
            id="main-content"
            aria-label={mainContentAriaLabel.value}
            className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background"
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-auto">
              <Outlet />
            </div>
            <TranslationStatusBar />
          </main>
          <WithResizer
            initialWidth={0}
            defaultOpenWidth={360}
            minWidth={RIGHT_PANEL_MIN_WIDTH}
            collapseWidth={RIGHT_PANEL_COLLAPSE_WIDTH}
            onResizeStart={() => {
              resizedPanelRef.current = activePanel;
            }}
            onCollapsedChange={(isCollapsed) => {
              if (isCollapsed) closeRightPanel();
              else if (resizedPanelRef.current) {
                openRightPanel(resizedPanelRef.current);
              }
            }}
            isOpen={activePanel !== null}
            handlePosition="left"
            isHandleVisible
            style={false}
            className={cn(
              activePanel !== null &&
                'border-s border-neutral/20 max-md:absolute! max-md:inset-y-0 max-md:inset-e-0 max-md:z-50 max-md:w-full! max-md:max-w-none! md:min-w-2',
              activePanel === null && 'overflow-hidden'
            )}
          >
            <aside
              aria-label={
                activePanel
                  ? PANEL_TITLES[activePanel]
                  : sidePanelAriaLabel.value
              }
              className="flex h-full min-h-0 flex-col overflow-hidden border-s border-neutral/20 bg-background"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-neutral/20 px-3 py-2">
                <span
                  className="min-w-0 truncate text-sm font-medium"
                  aria-hidden="true"
                >
                  {activePanel ? PANEL_TITLES[activePanel] : ''}
                </span>
                <Button
                  type="button"
                  label={closePanel.value}
                  onClick={closeRightPanel}
                  Icon={X}
                  variant="hoverable"
                  size="icon-md"
                />
              </div>
              <div
                ref={setDashboardRightPanelContainer}
                id="dashboard-right-panel"
                className="relative flex-1 overflow-hidden"
              />
            </aside>
          </WithResizer>
        </div>
        <DashboardFooter locale={locale} links={formattedFooterLinks} />
      </div>
    </AuthenticationBarrier>
  );
}
