import { Button } from '@intlayer/design-system/button';
import {
  useRemoteMcpTools,
  useWebMCPTools,
} from '@intlayer/design-system/hooks';
import { Settings } from '@intlayer/design-system/icons';
import { Link } from '@intlayer/design-system/link';
import { LocaleSwitcher } from '@intlayer/design-system/locale-switcher-drop-down';
import { Logo } from '@intlayer/design-system/logo';
import { Website_Scanner } from '@intlayer/design-system/routes';
import { getHTMLTextDir } from 'intlayer';
import type { FunctionComponent } from 'preact';
import { useIntlayer, useLocale } from 'preact-intlayer';
import { useEffect, useState } from 'preact/hooks';
import { useAccount } from '../auth/useAccount';
import { useSiteFeatures } from '../features/useSiteFeatures';
import {
  readStudioInstance,
  type StudioInstance,
  saveStudioInstance,
} from '../instance/studioInstance';
import { getMigrationDocLinks } from '../migration/getMigrationDocLinks';
import { useSitemapPages } from '../navigation/useSitemapPages';
import { reportHostDetection } from '../scan/scanClient';
import { AccountMenu } from './components/AccountMenu';
import { AuditSection } from './components/AuditSection';
import { I18nTagsSection } from './components/I18nTagsSection';
import { LocalesSection } from './components/LocalesSection';
import { MigrationSuggestion } from './components/MigrationSuggestion';
import { PageNavigator } from './components/PageNavigator';
import { PanelSection } from './components/PanelSection';
import { ShowcaseSuggestion } from './components/ShowcaseSuggestion';
import { SiteFeaturesSection } from './components/SiteFeaturesSection';
import { SwitchThemeSwitcher } from './components/SwitchThemeSwitcher';
import { TechnologyList } from './components/TechnologyList';
import {
  getSiteOriginPattern,
  isSiteAccessLostOnNavigation,
  requestSiteAccess,
} from './siteAccess';
import { useActiveTabDetection } from './useActiveTabDetection';
import { useAuditScan } from './useAuditScan';
import { useExtensionWebMCPTools } from './useExtensionWebMCPTools';

/** Scanner page URL, prefilled with the tab URL so the report runs on open. */
const getScannerPageUrl = (tabUrl: string | null): string => {
  if (!tabUrl) return Website_Scanner;

  const scannerPageUrl = new URL(Website_Scanner);
  scannerPageUrl.searchParams.set('url', tabUrl);

  return scannerPageUrl.toString();
};

/** Side panel root: local page detection + on-demand backend audit. */
export const App: FunctionComponent = () => {
  const {
    tabId,
    tabUrl,
    detection,
    isLoading,
    error,
    lastKnownTabUrl,
    requestAllSitesAccess,
  } = useActiveTabDetection();
  const scan = useAuditScan();
  const [instance, setInstance] = useState(readStudioInstance);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const accountState = useAccount(instance.backendUrl);
  const siteFeatures = useSiteFeatures(
    tabUrl && new URL(tabUrl).origin,
    detection,
    instance.backendUrl,
    accountState.account?.email
  );
  const sitemap = useSitemapPages(tabId, tabUrl);
  const { locale, availableLocales, setLocale } = useLocale();
  const {
    title,
    settings,
    analyzing,
    sectionTitles,
    errors,
    grantAllSitesAccess,
    grantSiteAccess,
    fullReport,
  } = useIntlayer('popup-app');

  // Keeps `<html lang/dir>` in sync, so RTL locales flip the layout.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);

  const { resetScan } = scan;

  // Store the detected stack on the backend (which may audit the host).
  useEffect(() => {
    if (detection) void reportHostDetection({ detection });
  }, [detection]);

  // Audit results describe one URL: drop them once the tab navigates.
  useEffect(() => {
    resetScan();
  }, [tabUrl, resetScan]);

  const changeInstance = (nextInstance: StudioInstance): void => {
    saveStudioInstance(nextInstance);
    setInstance(nextInstance);
  };

  const navigateTab = (url: string): void => {
    if (tabId === null) return;

    // The prompt needs the click gesture: request before anything is awaited.
    // Navigation goes ahead even if refused: the panel then offers the grant.
    const siteAccessRequest = isSiteAccessLostOnNavigation(tabUrl, url)
      ? requestSiteAccess(url)
      : Promise.resolve(true);

    void siteAccessRequest.then(() => chrome.tabs.update(tabId, { url }));
  };

  const lastKnownHostname =
    lastKnownTabUrl && getSiteOriginPattern(lastKnownTabUrl)
      ? new URL(lastKnownTabUrl).hostname
      : null;

  // Lets a browser agent inspect and audit the tab the way a user would,
  // alongside the documentation tools of the Intlayer MCP server.
  const extensionTools = useExtensionWebMCPTools({
    tabUrl,
    detection,
    detectionError: error,
    sitemap,
    scan,
    navigateTab,
  });
  const remoteTools = useRemoteMcpTools();

  useWebMCPTools([...extensionTools, ...remoteTools]);

  const hostname = tabUrl ? new URL(tabUrl).hostname : null;
  const isIntlayerDetected =
    detection?.technologies.some(
      (technology) => technology.id === 'intlayer'
    ) ?? false;
  const migrationDocLinks = detection
    ? getMigrationDocLinks(detection.technologies)
    : [];

  return (
    <main className="flex min-h-screen min-w-0 flex-col">
      <header className="flex items-center gap-3 p-4">
        <Logo className="size-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h1 className="sr-only">{title}</h1>
          {hostname && (
            <bdi
              dir="ltr"
              className="block truncate text-sm font-medium text-text"
            >
              {hostname}
            </bdi>
          )}
          <bdi dir="ltr" className="block text-xs text-muted-foreground">
            v{chrome.runtime.getManifest().version}
          </bdi>
        </div>
        <div className="flex items-center gap-1">
          <AccountMenu
            accountState={accountState}
            instance={instance}
            onInstanceChange={changeInstance}
          />
          <Button
            label={settings.value}
            Icon={Settings}
            variant="hoverable"
            color="text"
            size="icon-md"
            aria-expanded={isSettingsOpen}
            aria-controls="panel-settings"
            onClick={() => setIsSettingsOpen((isOpen) => !isOpen)}
          />
        </div>
      </header>

      {/* Not a floating menu: the locale list is one, and cannot be nested */}
      {isSettingsOpen && (
        <div
          id="panel-settings"
          className="mb-4 flex items-center justify-between gap-3 border-y border-text/10 px-4 py-3"
        >
          <SwitchThemeSwitcher />
          <LocaleSwitcher
            locale={locale}
            localeList={availableLocales}
            setLocale={setLocale}
            fullLocaleName={false}
            size="sm"
          />
        </div>
      )}

      {isLoading && (
        <p role="status" className="m-0 px-4 py-2 text-muted-foreground">
          {analyzing}
        </p>
      )}
      {error && (
        <div className="flex flex-1 flex-col gap-6 px-4 before:flex-1 after:flex-2">
          <p
            role="alert"
            className="m-0 text-center text-base leading-snug font-medium text-balance text-text"
          >
            {errors(error.code)}
            {error.detail && (
              <span className="mt-2 block text-sm font-normal text-muted-foreground">
                {error.detail}
              </span>
            )}
          </p>
          {error.code === 'accessRequired' && (
            <div className="flex flex-col gap-3">
              {lastKnownTabUrl && lastKnownHostname && (
                <Button
                  label={grantSiteAccess({ hostname: lastKnownHostname }).value}
                  color="text"
                  roundedSize="full"
                  isFullWidth
                  onClick={() => void requestSiteAccess(lastKnownTabUrl)}
                >
                  {grantSiteAccess({ hostname: lastKnownHostname })}
                </Button>
              )}
              <Button
                label={grantAllSitesAccess.value}
                variant={lastKnownHostname ? 'outline' : undefined}
                color="text"
                roundedSize="full"
                isFullWidth
                onClick={() => void requestAllSitesAccess()}
              >
                {grantAllSitesAccess}
              </Button>
            </div>
          )}
        </div>
      )}

      {detection && (
        <>
          {migrationDocLinks.length > 0 && (
            <MigrationSuggestion links={migrationDocLinks} />
          )}

          <PanelSection title={sectionTitles.technologies}>
            <TechnologyList technologies={detection.technologies} />
          </PanelSection>

          {isIntlayerDetected && (
            <SiteFeaturesSection
              siteFeatures={siteFeatures}
              accountState={accountState}
              instance={instance}
              onInstanceChange={changeInstance}
              tabId={tabId}
              pageUrl={tabUrl ?? detection.url}
              onNavigate={navigateTab}
            />
          )}

          <PanelSection title={sectionTitles.locales}>
            <LocalesSection detection={detection} onNavigate={navigateTab} />
          </PanelSection>

          <PanelSection title={sectionTitles.sitemap}>
            <PageNavigator
              currentUrl={detection.url}
              sitemap={sitemap}
              onNavigate={navigateTab}
            />
          </PanelSection>

          <PanelSection title={sectionTitles.seoTags}>
            <I18nTagsSection detection={detection} />
          </PanelSection>

          <PanelSection title={sectionTitles.audit}>
            <AuditSection scan={scan} tabUrl={tabUrl} />
            <Link
              href={getScannerPageUrl(tabUrl)}
              label={fullReport.value}
              isExternalLink
              color="neutral"
              underlined={false}
              className="self-center text-xs hover:text-text"
            >
              {fullReport}
            </Link>
          </PanelSection>

          {isIntlayerDetected && <ShowcaseSuggestion detection={detection} />}
        </>
      )}
    </main>
  );
};
