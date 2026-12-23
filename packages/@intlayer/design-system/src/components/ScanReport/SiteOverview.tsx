import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { getBundleSummary, getCheckValue } from './scanResult';
import type { ScanResult } from './types';

type SiteOverviewProps = {
  result: ScanResult;
  isScanning: boolean;
};

/** Preview of the scanned page, as shared on social networks, and its figures. */
export const SiteOverview: FC<SiteOverviewProps> = ({
  result: { url, site, checks },
  isScanning,
}) => {
  const { messages, fields, sitemapLabels, bundleContentLabels } =
    useIntlayer('analyzer-results');
  const { locale } = useLocale();

  if (!site && !isScanning) return null;

  const { totalsTable } = bundleContentLabels.summary;
  const bundle = getBundleSummary(checks);
  const formatValue = (value: string | number | undefined) =>
    typeof value === 'number'
      ? new Intl.NumberFormat(locale).format(value)
      : value;

  const figures: { id: string; label: ReactNode; value?: string }[] = [
    {
      id: 'locales',
      label: fields.localeCount,
      value: formatValue(site?.routing?.locales.length),
    },
    {
      id: 'urls',
      label: sitemapLabels.urlsDiscovered,
      value: formatValue(getCheckValue(checks.sitemap_sitemapPresent)),
    },
    { id: 'size', label: totalsTable.pageSize, value: bundle?.totalPageSize },
    {
      id: 'unused',
      label: totalsTable.unusedLocale,
      value: bundle?.unusedPercentOfLocale,
    },
  ];

  return (
    <section className="flex flex-col border-t border-text/10">
      <div className="flex flex-col gap-6 p-6 @xl:flex-row @xl:items-center @3xl:gap-10 @3xl:px-10 @3xl:py-8">
        <div className="aspect-[1.91/1] w-full shrink-0 overflow-hidden rounded-2xl border border-text/10 bg-text/5 [corner-shape:squircle] @xl:w-60 @3xl:w-80">
          {site?.image && (
            <img
              src={site.image}
              alt={messages.websitePreview.value}
              className="size-full object-cover"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <span
            dir="ltr"
            className="truncate font-mono text-xs text-muted-foreground rtl:text-end"
          >
            {url}
          </span>
          {site ? (
            <>
              <h2
                dir="auto"
                className="text-xl leading-snug font-medium text-balance text-text @3xl:text-2xl"
              >
                {site.title || messages.noTitle}
              </h2>
              <p
                dir="auto"
                className="line-clamp-4 text-sm leading-relaxed text-muted-foreground"
              >
                {site.description || messages.noDescription}
              </p>
            </>
          ) : (
            <div aria-hidden className="flex flex-col gap-3 pt-1">
              <span className="h-6 w-3/4 animate-pulse rounded-md bg-text/8" />
              <span className="h-4 w-full animate-pulse rounded-md bg-text/8" />
              <span className="h-4 w-2/3 animate-pulse rounded-md bg-text/8" />
            </div>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-px border-t border-text/10 bg-text/10 @2xl:grid-cols-4">
        {figures.map(({ id, label, value }) => (
          <div
            key={id}
            className="flex flex-col-reverse justify-end gap-1 bg-background px-6 py-5 @3xl:px-10"
          >
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd
              dir="ltr"
              className="text-2xl font-medium text-text tabular-nums rtl:text-end"
            >
              {value ?? (
                <span className="text-text/25">{isScanning ? '…' : '–'}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
