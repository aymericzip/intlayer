import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  useRemoteMcpTools,
  useWebMCPTools,
} from '@intlayer/design-system/hooks';
import { Link } from '@intlayer/design-system/link';
import { LocaleSwitcher } from '@intlayer/design-system/locale-switcher-drop-down';
import { Logo } from '@intlayer/design-system/logo';
import { Website_Scanner } from '@intlayer/design-system/routes';
import { getHTMLTextDir } from 'intlayer';
import { Settings } from 'lucide-react';
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useIntlayer, useLocale } from 'preact-intlayer';
import { useEffect, useState } from 'preact/hooks';
import { useAccount } from '../auth/useAccount';
import {
  readStudioInstance,
  type StudioInstance,
  saveStudioInstance,
} from '../instance/studioInstance';
import { getMigrationDocLinks } from '../migration/getMigrationDocLinks';
import { useSitemapPages } from '../navigation/useSitemapPages';
import { reportHostDetection } from '../scan/scanClient';
import { AccountMenu } from './components/AccountMenu';
import { AnalyticsCheck } from './components/AnalyticsCheck';
import { AuditSection } from './components/AuditSection';
import { I18nTagsSection } from './components/I18nTagsSection';
import { LocalesSection } from './components/LocalesSection';
import { MigrationSuggestion } from './components/MigrationSuggestion';
import { PageNavigator } from './components/PageNavigator';
import { ShowcaseSuggestion } from './components/ShowcaseSuggestion';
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

const Section: FunctionComponent<{
  title: ComponentChildren;
  children: ComponentChildren;
}> = ({ title, children }) => (
  <Container
    roundedSize="xl"
    background="with"
    border
    borderColor="neutral"
    padding="sm"
    className="min-w-0"
  >
    <h2 className="mt-0 mb-2 text-[11px] font-semibold tracking-wider text-neutral uppercase">
      {title}
    </h2>
    {children}
  </Container>
);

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
  const accountState = useAccount(instance.backendUrl);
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
    <main className="flex min-h-screen min-w-0 flex-col gap-3 p-3.5">
      <header className="flex items-center gap-2.5">
        <Logo className="size-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h1 className="sr-only">{title}</h1>
          {hostname && (
            <span className="block truncate text-sm font-semibold" dir="ltr">
              {hostname}
            </span>
          )}
          <span className="block text-xs text-neutral" dir="ltr">
            v{chrome.runtime.getManifest().version}
          </span>
        </div>
        <AccountMenu
          accountState={accountState}
          instance={instance}
          onInstanceChange={changeInstance}
        />
        <details className="relative">
          <summary
            aria-label={settings.value}
            className="flex size-9 cursor-pointer list-none items-center justify-center rounded-lg text-neutral hover:bg-card hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Settings size={18} aria-hidden="true" />
          </summary>
          <div className="absolute inset-e-0 z-10 mt-2 flex items-center gap-3 rounded-xl border border-text/10 bg-card p-3 shadow-lg">
            <SwitchThemeSwitcher />
            <LocaleSwitcher
              locale={locale}
              localeList={availableLocales}
              setLocale={setLocale}
              fullLocaleName={false}
              size="sm"
            />
          </div>
        </details>
      </header>

      {isLoading && <p className="m-0 text-neutral">{analyzing}</p>}
      {error && (
        <p className="m-0 text-error">
          {errors(error.code)}
          {error.detail && (
            <span className="block text-xs text-neutral">{error.detail}</span>
          )}
        </p>
      )}
      {error?.code === 'accessRequired' &&
        lastKnownTabUrl &&
        lastKnownHostname && (
          <Button
            label={grantSiteAccess({ hostname: lastKnownHostname }).value}
            isFullWidth
            onClick={() => void requestSiteAccess(lastKnownTabUrl)}
          >
            {grantSiteAccess({ hostname: lastKnownHostname })}
          </Button>
        )}
      {error?.code === 'accessRequired' && (
        <Button
          label={grantAllSitesAccess.value}
          variant={lastKnownHostname ? 'outline' : undefined}
          isFullWidth
          onClick={() => void requestAllSitesAccess()}
        >
          {grantAllSitesAccess}
        </Button>
      )}

      {detection && (
        <>
          {migrationDocLinks.length > 0 && (
            <MigrationSuggestion links={migrationDocLinks} />
          )}

          <Section title={sectionTitles.technologies}>
            <TechnologyList technologies={detection.technologies} />
            {isIntlayerDetected && (
              <AnalyticsCheck
                // A result describes one site, read by one account
                key={[
                  new URL(detection.url).origin,
                  instance.backendUrl,
                  accountState.account?.email,
                ].join()}
                pageUrl={detection.url}
                accountState={accountState}
                instance={instance}
              />
            )}
          </Section>

          <Section
            title={
              <>
                {sectionTitles.locales} &amp; {sectionTitles.navigation}
              </>
            }
          >
            <div className="flex min-w-0 flex-col gap-3">
              <LocalesSection detection={detection} />
              <PageNavigator
                detection={detection}
                sitemap={sitemap}
                onNavigate={navigateTab}
              />
            </div>
          </Section>

          <Section title={sectionTitles.seoTags}>
            <I18nTagsSection detection={detection} />
          </Section>

          <Section title={sectionTitles.audit}>
            <AuditSection scan={scan} tabUrl={tabUrl} />
            <div className="mt-3 text-center">
              <Link
                href={getScannerPageUrl(tabUrl)}
                label={fullReport.value}
                isExternalLink
                color="neutral"
                underlined={false}
                className="text-xs hover:text-text"
              >
                {fullReport}
              </Link>
            </div>
          </Section>

          {isIntlayerDetected && <ShowcaseSuggestion detection={detection} />}
        </>
      )}
    </main>
  );
};
