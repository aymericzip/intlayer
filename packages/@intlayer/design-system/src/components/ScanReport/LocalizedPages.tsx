import {
  getLocalizedPages,
  isBaseLocalePage,
} from '@intlayer/engine/scan/detection';
import { type FC, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';
import { getHreflangs } from './scanResult';
import { StatusMark } from './StatusMark';
import type { ScanResult } from './types';

type LocalizedPagesProps = {
  result: ScanResult;
  /** Scans another language version of the page. */
  onScanPage: (url: string) => void;
  isScanning: boolean;
};

/**
 * Other language versions of the page, to scan in one click. Most i18n issues
 * are on them, hence the note when the scanned page is the base one.
 */
export const LocalizedPages: FC<LocalizedPagesProps> = ({
  result: { url, checks, site },
  onScanPage,
  isScanning,
}) => {
  const { title, description, basePageNote } = useIntlayer(
    'localized-pages-section'
  );
  const hreflangs = useMemo(() => getHreflangs(checks), [checks]);
  const localizedPages = useMemo(
    () => getLocalizedPages(hreflangs, url),
    [hreflangs, url]
  );

  if (localizedPages.length < 2) return null;

  const isBasePage =
    site?.routing !== undefined &&
    isBaseLocalePage({ pageUrl: url, hreflangs, routing: site.routing });

  return (
    <section className="flex flex-col gap-4 border-t border-text/10 p-6 @3xl:px-10 @3xl:py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-base font-medium text-text">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {localizedPages.map(({ url: pageUrl, hreflang, isCurrent }) => (
          <li key={pageUrl}>
            <Button
              label={pageUrl}
              title={pageUrl}
              variant={isCurrent ? 'default' : 'outline'}
              color="text"
              size="sm"
              roundedSize="full"
              aria-current={isCurrent ? 'page' : undefined}
              disabled={isScanning && !isCurrent}
              onClick={() => {
                if (!isCurrent) onScanPage(pageUrl);
              }}
            >
              {hreflang}
            </Button>
          </li>
        ))}
      </ul>
      {isBasePage && !isScanning && (
        <p className="flex max-w-3xl items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <StatusMark status="warning" />
          {basePageNote}
        </p>
      )}
    </section>
  );
};
