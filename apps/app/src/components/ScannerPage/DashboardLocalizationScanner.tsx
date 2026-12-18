import { useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { SearchInput } from '@intlayer/design-system/input';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { cn } from '@intlayer/design-system/utils';
import { Globe, RefreshCw } from 'lucide-react';
import { type FC, useEffect, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { AnalyzerLoading } from './Analyzer/AnalyzerLoading';
import { AnalyzerResultsSection } from './AnalyzerResultsSection';
import { useLocalizationScan } from './useLocalizationScan';
import { useRecursiveScan } from './useRecursiveScan';

const isLocalUrl = (url: string | null): boolean => {
  if (!url) return false;
  try {
    const { hostname } = new URL(url);
    if (
      hostname === 'localhost' ||
      hostname.endsWith('.localhost') ||
      hostname === '[::1]' ||
      hostname === '0.0.0.0'
    )
      return true;
    const parts = hostname.split('.').map(Number);
    if (parts.length !== 4 || !parts.every(Number.isInteger)) return false;
    if (parts[0] === 10 || parts[0] === 127) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  } catch {
    /* ignore */
  }
  return false;
};

export const DashboardLocalizationScanner: FC = () => {
  const { session } = useSession();
  const { project } = session ?? {};
  const projectId = project?.id ? String(project.id) : 'default';
  const applicationURL = project?.configuration?.editor?.applicationURL ?? null;

  const {
    noApplicationUrl,
    goToProjectSettings,
    searchAriaLabel,
    searchPlaceholder,
    loadingUrls,
    noUrls,
    refreshLabel,
    selectUrlPrompt,
  } = useIntlayer('dashboard-localization-scanner');

  const { globalError, publicUrlRequired, localhostError } = useIntlayer(
    'localization-analyzer'
  );

  const isLocalApplication = isLocalUrl(applicationURL);

  const [externalError, setExternalError] = useState<string | null>(null);
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const [urlSearch, setUrlSearch] = useState('');

  const {
    error: scanError,
    isSingleScanLoading,
    progress,
    stepsMessage,
    score,
    domainData,
    mergedData,
    cachedAt,
    handleAnalyze,
  } = useLocalizationScan(globalError?.value);

  const scannedUrl = useMemo(() => {
    const urlKey = Object.keys(mergedData).find((key) => key.includes('\\'));
    if (!urlKey) return '';
    const sep = urlKey.indexOf('\\');
    return sep >= 0 ? urlKey.slice(sep + 1) : '';
  }, [mergedData]);

  const {
    isDiscovering,
    discoveredUrls,
    isRecursiveScanLoading,
    isPaused,
    recursiveJobId,
    recursiveStatus,
    handleDiscoverUrls,
    handleStartRecursiveAudit,
    handlePauseRecursiveAudit,
    handleResumeRecursiveAudit,
    handleCancelRecursiveAudit,
  } = useRecursiveScan(session, setExternalError);

  // Persist discovered URL list per project
  const [cachedUrls, setCachedUrls] = usePersistedStore<string[] | null>(
    `scanner-urls-${projectId}`,
    null
  );

  // Auto-discover on mount when applicationURL is known and no cache exists
  useEffect(() => {
    if (
      applicationURL &&
      !isLocalApplication &&
      cachedUrls === null &&
      !isDiscovering
    ) {
      handleDiscoverUrls(applicationURL);
    }
  }, [applicationURL, isLocalApplication]); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist URLs when discovery finishes
  useEffect(() => {
    if (discoveredUrls && discoveredUrls.length > 0) {
      setCachedUrls(discoveredUrls);
    }
  }, [discoveredUrls]); // eslint-disable-line react-hooks/exhaustive-deps

  const urls = cachedUrls ?? discoveredUrls ?? [];

  const origin = useMemo(() => {
    if (!urls.length) return '';
    try {
      return new URL(urls[0]).origin;
    } catch {
      return '';
    }
  }, [urls]);

  const filteredUrls = useMemo(() => {
    if (!urlSearch.trim()) return urls;
    const lower = urlSearch.toLowerCase();
    return urls.filter((url) => url.toLowerCase().includes(lower));
  }, [urls, urlSearch]);

  const handleRefresh = () => {
    if (!applicationURL || isDiscovering) return;
    setCachedUrls(null);
    handleDiscoverUrls(applicationURL);
  };

  const handleSelectUrl = (url: string) => {
    setSelectedUrl(url);
    handleAnalyze(url);
  };

  const error = scanError ?? externalError;

  const renderUrlSetup = (url: string | null) => (
    <EmptyState
      Icon={Globe}
      title={publicUrlRequired}
      className="min-w-0 px-4"
      description={
        url
          ? localhostError({
              url: (
                <code dir="ltr" className="font-mono wrap-anywhere">
                  {url}
                </code>
              ),
            })
          : noApplicationUrl
      }
    >
      <Link
        to={App_Dashboard_Projects_Path}
        hash="configuration"
        color="text"
        variant="button"
        label={goToProjectSettings.value}
      >
        {goToProjectSettings}
      </Link>
    </EmptyState>
  );

  if (!applicationURL || isLocalApplication) {
    return renderUrlSetup(applicationURL);
  }

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      {/* Left panel — URL list */}
      <div className="flex w-64 shrink-0 flex-col border-e border-neutral/20 px-2 pt-2">
        <div className="flex items-center gap-1 p-2">
          <SearchInput
            aria-label={searchAriaLabel.value}
            placeholder={searchPlaceholder.value}
            onChange={(e) => setUrlSearch(e.target.value)}
            value={urlSearch}
            size="sm"
            className="flex-1"
          />
          <Button
            Icon={RefreshCw}
            variant="hoverable"
            color="text"
            size="icon-sm"
            label={refreshLabel.value}
            disabled={isDiscovering}
            onClick={handleRefresh}
            className={cn(isDiscovering && 'animate-spin')}
          />
        </div>

        <ScrollFade className="min-h-0 flex-1">
          <ul
            className="flex flex-col gap-0.5 p-1"
            aria-label={searchAriaLabel.value}
          >
            {isDiscovering ? (
              <li className="px-3 py-4 text-center text-xs text-neutral">
                {loadingUrls}
              </li>
            ) : filteredUrls.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-neutral">
                {noUrls}
              </li>
            ) : (
              filteredUrls.map((url) => {
                const path = url.replace(origin, '') || '/';
                const isActive = selectedUrl === url;

                return (
                  <li key={url}>
                    <Button
                      variant="hoverable"
                      color="text"
                      size="sm"
                      label={url}
                      onClick={() => handleSelectUrl(url)}
                      textAlign="left"
                      className={cn(
                        'group w-full rounded-lg',
                        isActive && 'bg-card'
                      )}
                      isFullWidth
                    >
                      <span
                        dir="ltr"
                        className={cn(
                          'block w-full max-w-full truncate text-start font-mono text-xs font-normal transition-colors group-hover:text-text',
                          isActive ? 'text-text' : 'text-neutral'
                        )}
                      >
                        {path}
                      </span>
                    </Button>
                  </li>
                );
              })
            )}
          </ul>
        </ScrollFade>
      </div>

      {/* Right panel — scan results */}
      <ScrollFade className="flex min-w-0 flex-1 flex-col items-center p-4">
        {!selectedUrl && !isSingleScanLoading && !error && (
          <p className="mt-10 text-center text-sm text-neutral">
            {selectUrlPrompt}
          </p>
        )}

        {isSingleScanLoading && !recursiveJobId && (
          <AnalyzerLoading
            progress={progress}
            currentStep={stepsMessage ?? 'Analyzing…'}
          />
        )}

        <AnalyzerResultsSection
          domainData={domainData}
          score={score}
          mergedData={mergedData}
          url={scannedUrl || selectedUrl || ''}
          isSingleScanLoading={isSingleScanLoading}
          cachedAt={cachedAt}
          onRerun={() =>
            handleAnalyze(scannedUrl || selectedUrl || '', { refresh: true })
          }
          isDiscovering={isDiscovering}
          discoveredUrls={discoveredUrls}
          onDiscoverUrls={() => handleDiscoverUrls(applicationURL)}
          onStartWithUrls={(selectedUrls) =>
            handleStartRecursiveAudit(applicationURL, selectedUrls)
          }
          recursiveJobId={recursiveJobId}
          recursiveStatus={recursiveStatus}
          isRecursiveScanLoading={isRecursiveScanLoading}
          isPaused={isPaused}
          onPause={handlePauseRecursiveAudit}
          onResume={handleResumeRecursiveAudit}
          onCancel={handleCancelRecursiveAudit}
        />

        {error &&
          (isLocalUrl(selectedUrl) ? (
            renderUrlSetup(selectedUrl)
          ) : (
            <Container
              className="mt-6 max-w-xl"
              padding="xl"
              roundedSize="2xl"
              border
              borderColor="neutral"
            >
              <p className="text-center text-sm text-error">{error}</p>
            </Container>
          ))}
      </ScrollFade>
    </div>
  );
};
