import { useAuditAPI, useSession } from '@intlayer/design-system/api';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import {
  FullSiteAudit,
  ScanReport,
  useSiteScan,
} from '@intlayer/design-system/scan-report';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { useMutation } from '@tanstack/react-query';
import { Globe, ScanSearch } from 'lucide-react';
import { type FC, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { isLocalUrl } from './isLocalUrl';
import { PageList } from './PageList';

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
};

type ProjectScannerProps = { projectId: string; applicationURL: string };

/** Pages of the project on one side, the report of the chosen one beside. */
const ProjectScanner: FC<ProjectScannerProps> = ({
  projectId,
  applicationURL,
}) => {
  const { selectUrlPrompt } = useIntlayer('dashboard-localization-scanner');
  const { globalError } = useIntlayer('localization-analyzer');
  const auditAPI = useAuditAPI();
  const { result, progress, error, scan } = useSiteScan(
    `site-scan-result-${projectId}`
  );
  const [storedUrls, setStoredUrls] = usePersistedStore<string[] | null>(
    `scanner-urls-${projectId}`,
    null
  );
  const urls = Array.isArray(storedUrls) ? storedUrls : [];

  const { mutate: discoverUrls, isPending: isDiscovering } = useMutation({
    mutationKey: ['audit-discover-urls'],
    mutationFn: () => auditAPI.discoverUrls({ url: applicationURL }),
    // The page itself can always be scanned, even without a sitemap.
    onSuccess: (data) =>
      setStoredUrls(data.urls.length > 0 ? data.urls : [applicationURL]),
  });

  useEffect(() => {
    if (urls.length === 0) discoverUrls();
  }, []);

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden max-md:flex-col">
      <PageList
        urls={urls}
        activeUrl={result?.url}
        isLoading={isDiscovering}
        onSelect={scan}
        onRefresh={() => discoverUrls()}
      />

      <ScrollFade className="flex min-w-0 flex-1 flex-col items-center p-4 md:p-6">
        {error && (
          <p
            role="alert"
            className="my-6 max-w-xl text-center text-sm leading-relaxed text-error"
          >
            {error.origin === 'site' ? globalError : error.message}
          </p>
        )}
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
          !error && <EmptyState Icon={ScanSearch} title={selectUrlPrompt} />
        )}
      </ScrollFade>
    </div>
  );
};

export const DashboardLocalizationScanner: FC = () => {
  const { session } = useSession();
  const project = session?.project;
  const applicationURL = project?.configuration?.editor?.applicationURL;

  if (!project || !applicationURL || isLocalUrl(applicationURL)) {
    return <PublicUrlRequired url={applicationURL} />;
  }

  return (
    <ProjectScanner
      // Another project has its own pages and result.
      key={String(project.id)}
      projectId={String(project.id)}
      applicationURL={applicationURL}
    />
  );
};
