import { useSession } from '@intlayer/design-system/api';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import {
  FullSiteAudit,
  ScanErrorMessage,
  ScanReport,
  useDiscoverUrls,
  useSiteScan,
} from '@intlayer/design-system/scan-report';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { EmptyState } from '@intlayer/design-system/studio';
import { type FC, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { MagneticLink } from '#components/Link/MagneticLink';
import { useApplicationURL } from '#hooks/useApplicationURL';
import { isLocalUrl } from './isLocalUrl';
import { PageList } from './PageList';
import { PageListResizer } from './PageListResizer';

/** Asks for a public URL when the one of the project cannot be scanned. */
const PublicUrlRequired: FC<{ url?: string }> = ({ url }) => {
  const { noApplicationUrl, goToProjectSettings } = useIntlayer(
    'dashboard-localization-scanner'
  );
  const { publicUrlRequired, localhostError } = useIntlayer(
    'localization-analyzer'
  );

  return (
    <EmptyState
      glyph="globe"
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
      <MagneticLink
        to={App_Dashboard_Projects_Path}
        hash="configuration"
        color="text"
        variant="button"
        label={goToProjectSettings.value}
      >
        {goToProjectSettings}
      </MagneticLink>
    </EmptyState>
  );
};

type ProjectScannerProps = {
  /** Project, with its environment when it has its own URL. */
  scopeId: string;
  applicationURL: string;
};

/** Pages of the project on one side, the report of the chosen one beside. */
const ProjectScanner: FC<ProjectScannerProps> = ({
  scopeId,
  applicationURL,
}) => {
  const { selectUrlPrompt } = useIntlayer('dashboard-localization-scanner');
  const { result, progress, error, scan } = useSiteScan(
    `site-scan-result-${scopeId}`
  );
  const [storedUrls, setStoredUrls] = usePersistedStore<string[] | null>(
    `scanner-urls-${scopeId}`,
    null
  );
  const urls = Array.isArray(storedUrls) ? storedUrls : [];

  const { mutate: discoverUrls, isPending: isDiscovering } =
    useDiscoverUrls(setStoredUrls);

  useEffect(() => {
    if (urls.length === 0) discoverUrls(applicationURL);
  }, []);

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden max-md:flex-col">
      <PageListResizer>
        <PageList
          urls={urls}
          activeUrl={result?.url}
          isLoading={isDiscovering}
          onSelect={scan}
          onRefresh={() => discoverUrls(applicationURL)}
        />
      </PageListResizer>

      <ScrollFade className="flex min-w-0 flex-1 flex-col items-center p-4 md:p-6">
        {error && <ScanErrorMessage error={error} className="my-6" />}
        {result ? (
          <ScanReport
            className="max-w-5xl"
            result={result}
            progress={progress}
            onRerun={() => scan(result.url, { refresh: true })}
            onScanPage={scan}
          >
            <FullSiteAudit
              url={applicationURL}
              knownUrls={urls.length > 0 ? urls : undefined}
            />
          </ScanReport>
        ) : (
          !error && <EmptyState glyph="scan" title={selectUrlPrompt} />
        )}
      </ScrollFade>
    </div>
  );
};

export const DashboardLocalizationScanner: FC = () => {
  const { session } = useSession();
  const project = session?.project;
  const { applicationURL, applicationURLs } = useApplicationURL();

  if (!project || !applicationURL || isLocalUrl(applicationURL)) {
    return <PublicUrlRequired url={applicationURL} />;
  }

  const [mainURL] = applicationURLs;
  const hasOwnURL = mainURL !== project.configuration?.editor?.applicationURL;
  const scopeId = [
    project.id,
    ...(hasOwnURL && session.environment ? [session.environment.id] : []),
    ...(applicationURL === mainURL ? [] : [applicationURL]),
  ].join('-');

  return (
    <ProjectScanner
      // Another project has its own pages and result.
      key={scopeId}
      scopeId={scopeId}
      applicationURL={applicationURL}
    />
  );
};
