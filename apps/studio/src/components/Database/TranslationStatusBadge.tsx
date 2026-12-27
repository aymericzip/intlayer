import type { TranslationStatusAPI } from '@intlayer/backend-contract/database';
import { Badge, type BadgeProps } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  CircleHelp,
  CircleDashed,
  CircleAlert,
  PenLine,
  Languages,
  WandSparkles,
  Clock as Clock3,
  RefreshCw,
} from '@intlayer/design-system/icons';
import { Popover, PopoverHint } from '@intlayer/design-system/popover';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Status of a value in one locale, `missing` when it has none. */
export type DisplayedTranslationStatus = TranslationStatusAPI | 'missing';

/** Every displayed status, in the order of the legend. */
export const DISPLAYED_TRANSLATION_STATUSES: DisplayedTranslationStatus[] = [
  'source',
  'manual',
  'auto',
  'pending',
  'stale',
  'failed',
  'missing',
];

/** Badge style of each status; the label carries the meaning (UI-06). */
const STATUS_STYLES: Record<
  DisplayedTranslationStatus,
  Pick<BadgeProps, 'color' | 'variant' | 'className'>
> = {
  source: { color: 'text', variant: 'outline' },
  manual: { color: 'neutral', variant: 'default' },
  auto: { color: 'neutral', variant: 'outline' },
  pending: { color: 'neutral', variant: 'outline' },
  stale: {
    color: 'custom',
    variant: 'outline',
    className: 'border-warning text-warning',
  },
  failed: { color: 'error', variant: 'default' },
  missing: { color: 'neutral', variant: 'outline', className: 'opacity-70' },
};

type TranslationStatusBadgeProps = {
  status: DisplayedTranslationStatus;
  className?: string;
  compact?: boolean;
  /** Compact only: explains the status on hover. Off inside the legend. */
  showDetail?: boolean;
};

/** Translation status of a value (UI-23, UI-32). */
export const TranslationStatusBadge: FC<TranslationStatusBadgeProps> = ({
  status,
  className,
  compact,
  showDetail = true,
}) => {
  const { translationStatuses } = useIntlayer('database-common');
  const { className: statusClassName, ...style } = STATUS_STYLES[status];

  if (compact) {
    const label = translationStatuses[status].label.value;
    const Icon = {
      source: Languages,
      manual: PenLine,
      auto: WandSparkles,
      pending: Clock3,
      stale: RefreshCw,
      failed: CircleAlert,
      missing: CircleDashed,
    }[status];
    const icon = (
      <span
        className={cn(
          'shrink-0 text-text/50',
          status === 'failed' && 'text-error',
          status === 'stale' && 'text-warning'
        )}
      >
        <Icon className="size-3.5" aria-hidden />
        <span className="sr-only">{label}</span>
      </span>
    );

    if (!showDetail) return icon;

    return (
      // Hover detail, like the icon buttons of the dictionary list
      <PopoverHint
        className="shrink-0"
        panelClassName="w-64 flex-col gap-1"
        hint={
          <>
            <span className="font-semibold">{label}</span>
            <span className="text-neutral">
              {translationStatuses[status].description}
            </span>
          </>
        }
      >
        {icon}
      </PopoverHint>
    );
  }

  return (
    <Badge
      size="sm"
      aria-live="polite"
      {...style}
      className={cn('whitespace-nowrap', statusClassName, className)}
    >
      {translationStatuses[status].label}
    </Badge>
  );
};

/** Legend of the status badges (UI-23). */
export const TranslationStatusLegend: FC = () => {
  const { translationStatuses, legendTitle } = useIntlayer('database-common');

  return (
    <Popover identifier="translation-legend">
      <Button
        variant="hoverable"
        color="text"
        size="icon-lg"
        Icon={CircleHelp}
        label={legendTitle.value}
      />
      {/* Dynamic detail: opens toward the side with room, so it never slides
          under the dashboard sidebar */}
      <Popover.Detail
        identifier="translation-legend"
        className="w-96 max-w-[90vw] rounded-xl"
      >
        <Container
          className="max-h-[70vh] overflow-auto p-3 text-sm"
          roundedSize="xl"
        >
          <p className="mb-2 font-bold">{legendTitle}</p>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2">
            {DISPLAYED_TRANSLATION_STATUSES.map((status) => (
              <div key={status} className="contents">
                <dt className="flex items-center gap-2">
                  <TranslationStatusBadge
                    status={status}
                    compact
                    showDetail={false}
                  />
                  <TranslationStatusBadge status={status} />
                </dt>
                <dd className="text-neutral">
                  {translationStatuses[status].description}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </Popover.Detail>
    </Popover>
  );
};
