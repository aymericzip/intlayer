import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Popover, type PopoverXAlign } from '@intlayer/design-system/popover';
import { cn } from '@intlayer/design-system/utils';
import { getLocalizedUrl } from 'intlayer';
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { Link } from '~/components/Link/Link';

/**
 * Documentation dates are calendar days (`YYYY-MM-DD`), which `Date` parses as
 * UTC midnight. Formatting them in the ambient time zone would resolve to the
 * previous day on any runtime behind UTC — so the pages prerendered on a UTC
 * builder and the browser rendering them in, say, `America/Guatemala` would
 * disagree on the day and fail hydration. Pinning the zone keeps both sides on
 * the calendar day the document actually carries.
 */
export const CALENDAR_DAY_TIME_ZONE = 'UTC';

type HistoryProps = {
  pageUrl: string;
  updatedAt: string;
  baseUpdatedAt?: string;
  history?: {
    version: string;
    date: string;
    changes: string;
  }[];
  xAlign?: PopoverXAlign;
  /** Content of the trigger, shown on its own when there is no history */
  children: ReactNode;
};

/** Reveals the version history of a document from its update date. */
export const History: FC<HistoryProps> = ({
  pageUrl,
  updatedAt,
  baseUpdatedAt,
  history = [],
  xAlign = 'start',
  children,
}) => {
  const formatDate = useDate();
  const { defaultLocale, setLocale } = useLocale();
  const { message, link, versionHistory } = useIntlayer('doc-history');

  const localizedUrl = getLocalizedUrl(pageUrl, defaultLocale);

  const isOutdated = Boolean(
    baseUpdatedAt &&
    updatedAt &&
    new Date(baseUpdatedAt).getTime() > new Date(updatedAt).getTime()
  );

  if (history.length === 0 && !isOutdated) return <>{children}</>;

  return (
    <Popover identifier="outdated-translation">
      <Button
        label={null}
        variant="hoverable"
        size="custom"
        color="custom"
        className={cn(
          '-mx-1.5 px-1.5 py-0.5 font-normal',
          isOutdated && 'text-warning'
        )}
      >
        {children}
        <span className="sr-only">{versionHistory.title}</span>
      </Button>
      <Popover.Detail
        identifier="outdated-translation"
        roundedSize="2xl"
        className="flex min-w-64 flex-1 flex-col gap-2 p-3 text-sm text-muted-foreground group-focus-within/popover:delay-100 group-hover/popover:delay-100"
        xAlign={xAlign}
        isFocusable
      >
        {isOutdated && baseUpdatedAt && (
          <>
            <p>
              {message.before}{' '}
              <strong className="mx-1">
                {formatDate(baseUpdatedAt, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  timeZone: CALENDAR_DAY_TIME_ZONE,
                })}
              </strong>
              {message.after}
            </p>
            <Link
              to={localizedUrl}
              locale={defaultLocale}
              label={link.label.value}
              color="text"
              onClick={() => setLocale(defaultLocale)}
            >
              {link.content}
            </Link>
          </>
        )}

        <Container
          className={cn('max-h-[60vh] min-w-64', isOutdated && 'mt-3')}
          separator="y"
          role="list"
          background="none"
          roundedSize="none"
          aria-label="Document history"
          isScrollable
          header={
            <h4 className="px-3 pt-1 pb-3 text-sm font-medium text-foreground">
              {versionHistory.title}
            </h4>
          }
        >
          <ol className="divide-y divide-dashed divide-text/20 p-1">
            {history.map(({ version, date, changes }) => (
              <li
                className="flex flex-row items-center justify-between gap-3 px-2 py-1 pe-1.5"
                key={`${version}-${date}-${changes}`}
              >
                <span className="mt-1 text-xs text-foreground">{changes}</span>
                <div className="flex flex-col items-end justify-between gap-1 px-2 py-1 text-sm text-muted-foreground">
                  <span className="text-nowrap">v{version}</span>
                  {date && (
                    <span className="text-nowrap">
                      {formatDate(date, {
                        timeZone: CALENDAR_DAY_TIME_ZONE,
                      })}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </Popover.Detail>
    </Popover>
  );
};
