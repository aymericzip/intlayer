import {
  getLocalizedPages,
  isBaseLocalePage,
} from '@intlayer/engine/scan/detection';
import { type FC, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ChoiceTabs } from '../TabSelector';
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

  const currentPage = localizedPages.find(({ isCurrent }) => isCurrent);
  const isBasePage =
    site?.routing !== undefined &&
    isBaseLocalePage({ pageUrl: url, hreflangs, routing: site.routing });

  return (
    <section className="flex flex-col gap-4 border-t border-text/10 p-6 @3xl:px-10 @3xl:py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-base font-medium text-text">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ChoiceTabs
        label={title.value}
        choices={localizedPages.map(({ url: pageUrl, hreflang }) => ({
          value: pageUrl,
          label: <bdi dir="ltr">{hreflang}</bdi>,
          title: pageUrl,
        }))}
        selected={currentPage?.url}
        onSelect={(pageUrl) => {
          if (pageUrl !== currentPage?.url) onScanPage(pageUrl);
        }}
        isDisabled={isScanning}
      />
      {isBasePage && !isScanning && (
        <p className="flex max-w-3xl items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <StatusMark status="warning" />
          {basePageNote}
        </p>
      )}
    </section>
  );
};
