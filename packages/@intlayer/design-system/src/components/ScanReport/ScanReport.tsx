import { cn } from '@utils/cn';
import type { FC, PropsWithChildren } from 'react';
import { Container } from '../Container';
import { CheckGroups } from './CheckGroups';
import { LocalizedPages } from './LocalizedPages';
import { ScanVerdict } from './ScanVerdict';
import { SiteOverview } from './SiteOverview';
import { SiteStack } from './SiteStack';
import type { ScanProgress, ScanResult } from './types';

type ScanReportProps = PropsWithChildren<{
  result: ScanResult;
  /** Progress of the running scan. The report fills up as it advances. */
  progress?: ScanProgress | null;
  /** Runs a new scan of the page, without the cache. */
  onRerun?: () => void;
  /** Scans another language version of the page. */
  onScanPage?: (url: string) => void;
  className?: string;
}>;

/**
 * Report of the i18n SEO scanner. Lays itself out from its own width, so it
 * fits a page as well as a panel. `children` are the next actions, at the end.
 */
export const ScanReport: FC<ScanReportProps> = ({
  result,
  progress = null,
  onRerun,
  onScanPage,
  className,
  children,
}) => {
  const isScanning = progress !== null;

  return (
    <Container
      roundedSize="3xl"
      border
      borderColor="neutral"
      className={cn(
        '@container w-full shrink-0 overflow-hidden text-start',
        className
      )}
    >
      <div className="bg-background">
        <ScanVerdict result={result} progress={progress} onRerun={onRerun} />
        <SiteOverview result={result} isScanning={isScanning} />
        <SiteStack site={result.site} isScanning={isScanning} />
        {onScanPage && (
          <LocalizedPages
            result={result}
            onScanPage={onScanPage}
            isScanning={isScanning}
          />
        )}
        <CheckGroups checks={result.checks} isScanning={isScanning} />
        {children}
      </div>
    </Container>
  );
};
