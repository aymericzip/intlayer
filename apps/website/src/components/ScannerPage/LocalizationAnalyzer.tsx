import { useSession } from '@intlayer/design-system/api';
import { useIsMounted, useWebMCPTools } from '@intlayer/design-system/hooks';
import { App_Auth_SignIn } from '@intlayer/design-system/routes';
import {
  FullSiteAudit,
  type ScanError,
  ScanErrorMessage,
  ScanReport,
  useSiteScan,
} from '@intlayer/design-system/scan-report';
import { type FC, useEffect, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import { useSearchParamState } from '~/hooks/useSearchParamState';
import { AnalyzerForm } from './Analyzer/Form/AnalyzerForm';
import { useAnalyzerUrlSchema } from './Analyzer/Form/useAnalyzerUrlSchema';
import { ScanOverview } from './ScanOverview';
import { useScannerWebMCPTools } from './useScannerWebMCPTools';

export const LocalizationAnalyzer: FC = () => {
  const { session } = useSession();
  const isMounted = useIsMounted();
  const { loginToAuditFullSite } = useIntlayer('localization-analyzer');
  const urlSchema = useAnalyzerUrlSchema();
  const siteScan = useSiteScan();
  const { progress, isScanning, error, scan, cancel } = siteScan;
  // The last result is read from the browser, unknown to the server.
  const result = isMounted ? siteScan.result : null;

  const { params, setParam } = useSearchParamState({
    auto_start: { type: 'boolean', fallbackValue: false },
    url: { type: 'string', fallbackValue: '' },
  });
  // Page requested by the URL, before another scan was started from here
  const [replacedAutoStartUrl, setReplacedAutoStartUrl] = useState<string>();
  const autoStartUrl = isMounted && params.auto_start ? params.url : '';
  const autoStart = autoStartUrl
    ? urlSchema.safeParse({ url: autoStartUrl })
    : undefined;
  const invalidUrlMessage =
    autoStart?.success === false && replacedAutoStartUrl !== autoStartUrl
      ? autoStart.error.issues[0]?.message
      : undefined;
  const autoStartedUrlRef = useRef<string | null>(null);

  // Lets a browser agent run the scanner the way a user would
  useWebMCPTools(
    useScannerWebMCPTools({ urlSchema, scan, result, isScanning })
  );

  const scanUrl = (url: string) => {
    setReplacedAutoStartUrl(autoStartUrl);
    return scan(url);
  };

  const scanPage = (url: string) => {
    setParam('url', url);
    void scanUrl(url);
  };

  // A link from another page asks for a scan, unless its result is on screen.
  useEffect(() => {
    if (!autoStartUrl || autoStartedUrlRef.current === autoStartUrl) return;
    autoStartedUrlRef.current = autoStartUrl;

    if (autoStart?.success && autoStart.data.url !== siteScan.result?.url) {
      void scan(autoStart.data.url);
    }
  }, [autoStartUrl]);

  const displayedError: ScanError | null = invalidUrlMessage
    ? { origin: 'url', message: invalidUrlMessage }
    : error;

  return (
    <>
      <AnalyzerForm
        // Re-mount on URL change so the input shows the scanned page.
        key={params.url}
        size="lg"
        className="mt-10"
        onAnalyze={scanUrl}
        loading={isScanning}
        onCancel={cancel}
      />

      {displayedError && (
        <ScanErrorMessage error={displayedError} className="mt-6" />
      )}

      {result ? (
        <ScanReport
          className="mt-12 max-w-6xl"
          result={result}
          progress={progress}
          onRerun={() => scan(result.url, { refresh: true })}
          onScanPage={scanPage}
        >
          <FullSiteAudit
            key={URL.parse(result.url)?.origin}
            url={result.url}
            signInAction={
              session ? undefined : (
                <Link
                  to={`${App_Auth_SignIn}?redirect_url=${encodeURIComponent(
                    window.location.href
                  )}`}
                  color="text"
                  variant="button"
                  signal="login_click"
                  label={loginToAuditFullSite.value}
                >
                  {loginToAuditFullSite}
                </Link>
              )
            }
          />
        </ScanReport>
      ) : (
        <ScanOverview />
      )}
    </>
  );
};
