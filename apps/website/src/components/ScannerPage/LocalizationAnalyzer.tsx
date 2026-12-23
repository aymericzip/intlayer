import { useSession } from '@intlayer/design-system/api';
import { useIsMounted, useWebMCPTools } from '@intlayer/design-system/hooks';
import { App_Auth_SignIn } from '@intlayer/design-system/routes';
import {
  FullSiteAudit,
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
  const content = useIntlayer('localization-analyzer');
  const urlSchema = useAnalyzerUrlSchema();
  const siteScan = useSiteScan();
  const { progress, isScanning, error, scan, cancel } = siteScan;
  // The last result is read from the browser, unknown to the server.
  const result = isMounted ? siteScan.result : null;

  const { params, setParam } = useSearchParamState({
    auto_start: { type: 'boolean', fallbackValue: false },
    url: { type: 'string', fallbackValue: '' },
  });
  const [invalidUrlMessage, setInvalidUrlMessage] = useState<string>();
  const autoStartedUrlRef = useRef<string | null>(null);

  // Lets a browser agent run the scanner the way a user would
  useWebMCPTools(
    useScannerWebMCPTools({ urlSchema, scan, result, isScanning })
  );

  const scanUrl = (url: string) => {
    setInvalidUrlMessage(undefined);
    return scan(url);
  };

  const scanPage = (url: string) => {
    setParam('url', url);
    void scanUrl(url);
  };

  // A link from another page asks for a scan, unless its result is on screen.
  useEffect(() => {
    if (
      !isMounted ||
      !params.auto_start ||
      !params.url ||
      autoStartedUrlRef.current === params.url
    ) {
      return;
    }
    autoStartedUrlRef.current = params.url;

    const parsed = urlSchema.safeParse({ url: params.url });

    if (!parsed.success) {
      setInvalidUrlMessage(parsed.error.issues[0]?.message);
    } else if (parsed.data.url !== siteScan.result?.url) {
      void scanUrl(parsed.data.url);
    }
  }, [isMounted, params.auto_start, params.url]);

  const errorMessage =
    invalidUrlMessage ??
    (error?.origin === 'site'
      ? content.globalError
      : error && `${content.error.value} ${error.message}`);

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

      {errorMessage && (
        <p
          role="alert"
          className="mt-6 max-w-2xl text-center text-sm leading-relaxed text-error"
        >
          {errorMessage}
        </p>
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
                  label={content.loginToAuditFullSite.value}
                >
                  {content.loginToAuditFullSite}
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
