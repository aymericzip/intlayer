import type {
  ActivityEventAPI,
  ActivityType,
} from '@intlayer/backend-contract/common';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Badge } from '@intlayer/design-system/badge';
import { Container } from '@intlayer/design-system/container';
import {
  Book,
  Database,
  Flag,
  FlaskConical,
  FolderOpen,
  Image,
  KeyRound,
  LogIn,
  type IconComponent,
  MessageCircle,
  Tag,
  Terminal,
} from '@intlayer/design-system/icons';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate, useRelativeTime } from 'react-intlayer/format';
import { PageError } from '#components/PageStates/PageStates';
import { Skeleton } from '#components/Skeleton';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Active when something happened within this delay. */
const ACTIVE_THRESHOLD_MS = 30 * DAY_MS;

const EVENT_ICONS: Record<ActivityType, IconComponent> = {
  signIn: LogIn,
  cliLogin: Terminal,
  accessKey: KeyRound,
  project: FolderOpen,
  dictionary: Book,
  tag: Tag,
  flag: Flag,
  experiment: FlaskConical,
  databaseTable: Database,
  asset: Image,
  discussion: MessageCircle,
};

export type ActivityCounter = {
  key:
    | 'activeSessionCount'
    | 'activeMemberCount'
    | 'projectCount'
    | 'dictionaryCount'
    | 'discussionCount'
    | 'aiRequestCount';
  count: number;
};

type AdminActivityCardProps = {
  /** Left out while it loads. */
  activity?: { lastActiveAt: string | null; events: ActivityEventAPI[] } | null;
  counters: ActivityCounter[];
  isError: boolean;
  onRetry: () => void;
  /** Whether the events name their project. */
  isProjectShown?: boolean;
};

/**
 * Tells an admin whether a user, a project or an organization is active: last
 * activity, usage and latest events.
 */
export const AdminActivityCard: FC<AdminActivityCardProps> = ({
  activity,
  counters,
  isError,
  onRetry,
  isProjectShown = false,
}) => {
  const {
    title,
    lastActivity,
    noActivity,
    status,
    statusHint,
    counters: counterLabels,
    actions,
    events: eventLabels,
  } = useIntlayer('admin-activity-card');
  const [now] = useState(() => new Date());
  const formatDate = useDate();
  const formatRelativeTime = useRelativeTime();

  if (isError) return <PageError size="sm" onRetry={onRetry} />;

  if (!activity) return <Skeleton className="h-64 w-full rounded-3xl" />;

  const { lastActiveAt, events } = activity;
  const isActive =
    lastActiveAt !== null &&
    now.getTime() - new Date(lastActiveAt).getTime() < ACTIVE_THRESHOLD_MS;

  return (
    <Container
      roundedSize="3xl"
      padding="md"
      border
      borderColor="neutral"
      className="gap-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-medium text-text">{title}</h3>
          <p
            className="mt-1 text-sm text-neutral"
            title={lastActiveAt ? formatDate(lastActiveAt, 'short') : undefined}
          >
            {lastActiveAt
              ? lastActivity({
                  date: formatRelativeTime(lastActiveAt, now, {
                    unit: 'day',
                    numeric: 'auto',
                  }),
                })
              : noActivity}
          </p>
        </div>
        <Badge
          variant="outline"
          className="shrink-0"
          color={isActive ? 'success' : 'neutral'}
          title={statusHint.value}
        >
          {isActive ? status.active : status.inactive}
        </Badge>
      </div>

      <dl className="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-4">
        {counters.map(({ key, count }) => (
          <div key={key} className="flex flex-col-reverse justify-end">
            <dt className="text-sm text-neutral">{counterLabels[key]}</dt>
            <dd className="text-xl font-medium text-text tabular-nums">
              <AnimatedNumber value={count} />
            </dd>
          </div>
        ))}
      </dl>

      {events.length > 0 && (
        <ul className="flex flex-col gap-3">
          {events.map(
            ({ type, action, date, label, projectName, userName }) => {
              const EventIcon = EVENT_ICONS[type];
              // The name of a project is already its label
              const details = [
                action && actions[action].value,
                type !== 'project' && isProjectShown && projectName,
                userName,
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <li
                  key={`${type}-${date}-${label}-${userName}`}
                  className="flex items-start gap-3 text-sm"
                >
                  <EventIcon
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-neutral"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate" title={label}>
                      {eventLabels[type]}
                      {label && (
                        <span className="text-neutral"> · {label}</span>
                      )}
                    </p>
                    {details && (
                      <p className="truncate text-xs text-neutral">{details}</p>
                    )}
                  </div>
                  <time
                    dateTime={date}
                    className="shrink-0 text-xs text-neutral tabular-nums"
                  >
                    {formatDate(date, 'short')}
                  </time>
                </li>
              );
            }
          )}
        </ul>
      )}
    </Container>
  );
};
