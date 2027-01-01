import type { DatabaseJobAPI } from '@intlayer/backend-contract/database';
import {
  useFillAllTranslations,
  useGetDictionariesIndex,
  usePauseTranslationJob,
  useResumeTranslationJob,
  useSession,
  useStopTranslationJob,
  useUpdateProject,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { useDictionaryAccess } from '@intlayer/design-system/dictionary-field-editor';
import {
  CircleAlert as AlertCircle,
  ArrowRight,
  CircleCheck as CheckCircle2,
  Database,
  type IconComponent,
  Pause,
  Play,
  RefreshCw,
  Settings,
  WandSparkles,
  X,
  CircleX as XCircle,
  Zap,
} from '@intlayer/design-system/icons';
import { Checkbox, SearchInput } from '@intlayer/design-system/input';
import { Loader } from '@intlayer/design-system/loader';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { EmptyState } from '@intlayer/design-system/studio';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { useToast } from '@intlayer/design-system/toaster';
import { cn } from '@intlayer/design-system/utils';
import { type FC, memo, type ReactNode, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { isSettingsAdmin } from '#components/Dashboard/SettingsSectionLayout/settingsSections';
import { JobProgress } from '#components/Database/JobProgress';
import { Link } from '#components/Link/Link';
import {
  DashboardRightPanelId,
  useDashboardRightPanel,
  useDashboardRightPanelContainer,
  useRegisterDashboardRightPanel,
} from '#hooks/useDashboardRightPanel';
import { useDatabaseTranslationJobs } from '#hooks/useDatabaseTranslationJobs';
import {
  getJobPercentage,
  isJobRunning,
  isRichProgress,
  type TranslationJob,
  type TranslationJobPendingAction,
  type TranslationTaskProgress,
  useTranslationJobs,
} from '#hooks/useTranslationJobs';
import { listIndexedDictionaries } from '#utils/listIndexedDictionaries';

/** Finished entries shown in "Recent activity" before "View all". */
const COLLAPSED_RECENT_COUNT = 3;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Fill-style task list of a job. Jobs created by the current worker carry
 * `progress.tasks`; older jobs fall back to the flat `dictionaryKeys` +
 * `currentKey` progress shape.
 */
const getJobTasks = (job: TranslationJob): TranslationTaskProgress[] => {
  const progress = isRichProgress(job.progress) ? job.progress : null;

  if (progress?.tasks) return progress.tasks;

  const dictionaryKeys = job.data?.dictionaryKeys ?? [];

  return dictionaryKeys.map((key) => {
    const isCurrent = progress?.currentKey === key;
    return {
      dictionaryId: key,
      dictionaryKey: key,
      targetLocales: [],
      completedLocales: [],
      state: progress?.completedKeys.includes(key)
        ? 'completed'
        : progress?.failedKeys.includes(key)
          ? 'failed'
          : isCurrent
            ? 'active'
            : 'pending',
      currentLocale: isCurrent ? (progress?.currentLocale ?? null) : null,
      currentChunk: isCurrent ? (progress?.currentChunk ?? null) : null,
      totalChunks: isCurrent ? (progress?.totalChunks ?? null) : null,
    };
  });
};

type RecentActivityStatus = 'completed' | 'failed' | 'cancelled';

/** One finished translation, dictionary or database, in a common shape. */
type RecentActivityItem = {
  id: string;
  kind: 'dictionary' | 'database';
  subtitle: string;
  targetLocales: string[];
  status: RecentActivityStatus;
  updatedAt: number;
  /** Set on failed dictionary jobs, which can be restarted. */
  retryJobId?: string;
};

const DATABASE_STATUS_TO_ACTIVITY: Partial<
  Record<DatabaseJobAPI['status'], RecentActivityStatus>
> = { done: 'completed', failed: 'failed', cancelled: 'cancelled' };

/** Dictionary keys a job translates, shortened for a one-line subtitle. */
const getJobSubtitle = (job: TranslationJob): string => {
  const keys =
    job.data?.dictionaryKeys ??
    getJobTasks(job).map((task) => task.dictionaryKey);
  const shownKeys = keys.slice(0, 2).join(', ');

  return keys.length > 2 ? `${shownKeys} +${keys.length - 2}` : shownKeys;
};

const toRecentItem = (
  job: TranslationJob,
  canRetry: boolean
): RecentActivityItem => ({
  id: job.jobId,
  kind: 'dictionary',
  subtitle: getJobSubtitle(job),
  targetLocales: job.data?.targetLocales ?? [],
  status: job.state === 'failed' ? 'failed' : 'completed',
  updatedAt: job.updatedAt ?? 0,
  retryJobId: canRetry && job.state === 'failed' ? job.jobId : undefined,
});

// ─── Small pieces ─────────────────────────────────────────────────────────────

const LocaleChip: FC<{ locale: string; isSource?: boolean }> = ({
  locale,
  isSource = false,
}) => (
  <span
    dir="ltr"
    className={cn(
      'rounded-md px-2 py-1 font-mono text-xs font-medium uppercase',
      isSource ? 'bg-neutral/15 text-text' : 'bg-neutral/10 text-neutral'
    )}
  >
    {locale}
  </span>
);

/** `FR → EN ES IT`, the direction of a translation. */
const LocaleFlow: FC<{ source?: string; targets: string[] }> = ({
  source,
  targets,
}) => (
  <div className="flex rtl-mirror-icons flex-wrap items-center gap-1.5">
    {source && (
      <>
        <LocaleChip locale={source} isSource />
        <ArrowRight className="size-3.5 text-neutral" aria-hidden="true" />
      </>
    )}
    {targets.map((locale) => (
      <LocaleChip key={locale} locale={locale} />
    ))}
  </div>
);

const ActivityIcon: FC<{ Icon: IconComponent }> = ({ Icon }) => (
  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral/10 text-text">
    <Icon className="size-4.5" aria-hidden="true" />
  </span>
);

const STATUS_BADGE_CLASS: Record<
  RecentActivityStatus | 'running' | 'paused' | 'queued',
  string
> = {
  running: 'bg-success/10 text-success',
  queued: 'bg-neutral/10 text-neutral',
  paused: 'bg-warning/10 text-warning',
  completed: 'bg-success/10 text-success',
  failed: 'bg-error/10 text-error',
  cancelled: 'bg-neutral/10 text-neutral',
};

const StatusBadge: FC<{
  status: keyof typeof STATUS_BADGE_CLASS;
  label: string;
  isLoading?: boolean;
}> = ({ status, label, isLoading = false }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
      STATUS_BADGE_CLASS[status]
    )}
  >
    {isLoading && <Loader className="size-3" />}
    {label}
  </span>
);

const IconButton: FC<{
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: 'neutral' | 'error';
  children: ReactNode;
}> = ({ label, onClick, disabled, tone = 'neutral', children }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className={cn(
      'rounded p-1 transition-opacity disabled:pointer-events-none disabled:opacity-40',
      tone === 'error'
        ? 'text-error hover:bg-error/10'
        : 'text-neutral hover:bg-neutral/10'
    )}
  >
    {children}
  </button>
);

/** One dictionary of a running job: a line of the live log. */
const TaskRow: FC<{ task: TranslationTaskProgress; isCancelled: boolean }> =
  memo(({ task, isCancelled }) => {
    const { statusCancelled } = useIntlayer('translation-status-aside');
    const isCurrent = task.state === 'active' && !isCancelled;
    const hasLocaleDetail = task.targetLocales.length > 0;

    return (
      <li className="flex items-center gap-2 py-1 text-sm">
        {task.state === 'completed' ? (
          <CheckCircle2 className="size-4 shrink-0 text-success" />
        ) : task.state === 'failed' ? (
          <XCircle className="size-4 shrink-0 text-error" />
        ) : isCancelled || task.state === 'cancelled' ? (
          <XCircle className="size-4 shrink-0 text-neutral" />
        ) : isCurrent ? (
          <Loader className="size-4 shrink-0" />
        ) : (
          <span className="block size-4 shrink-0 rounded-full border border-neutral/40" />
        )}
        <span className="min-w-0 flex-1 truncate font-mono text-xs">
          {task.dictionaryKey}
          {isCurrent && task.currentLocale && (
            <span className="text-neutral">
              {' '}
              · {task.currentLocale}
              {task.currentChunk && task.totalChunks && task.totalChunks > 1
                ? ` ${task.currentChunk}/${task.totalChunks}`
                : ''}
            </span>
          )}
          {(isCancelled || task.state === 'cancelled') && (
            <span className="text-neutral"> · {statusCancelled}</span>
          )}
        </span>
        {hasLocaleDetail && (
          <span className="shrink-0 font-mono text-xs text-neutral">
            {task.completedLocales.length}/{task.targetLocales.length}
          </span>
        )}
      </li>
    );
  });

// ─── Current activity card ────────────────────────────────────────────────────

type ActivityCardProps = {
  job: TranslationJob;
  defaultLocale?: string;
  fallbackTargetLocales: string[];
  onStop: (jobId: string) => void;
  onPause: (jobId: string) => void;
  onResume: (jobId: string) => void;
  /** Whether the member may pause, resume and stop the job. */
  canControl: boolean;
};

/** A running (or paused) dictionary translation, with its live log. */
const ActivityCard: FC<ActivityCardProps> = memo(
  ({
    job,
    defaultLocale,
    fallbackTargetLocales,
    onStop,
    onPause,
    onResume,
    canControl,
  }) => {
    const content = useIntlayer('translation-status-aside');
    const formatNumber = useNumber();
    const percentage = Math.round(getJobPercentage(job.progress));
    const tasks = getJobTasks(job);
    const completedCount = tasks.filter(
      (task) => task.state === 'completed'
    ).length;

    const isPaused = job.isPaused || job.pendingAction === 'pausing';
    const isStopping = job.pendingAction === 'stopping';
    const isBusy = !canControl || isStopping || job.pendingAction !== undefined;
    const targetLocales = job.data?.targetLocales ?? fallbackTargetLocales;

    return (
      <Container
        className="flex flex-col gap-3 bg-background p-4"
        roundedSize="2xl"
        border
        borderColor="neutral"
      >
        <div className="flex items-start gap-3">
          <ActivityIcon Icon={Database} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-semibold">{content.dictionaryUpdated}</span>
            <span className="truncate font-mono text-xs text-neutral">
              {getJobSubtitle(job)}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <StatusBadge
              status={isPaused ? 'paused' : 'running'}
              label={
                isPaused
                  ? content.statusPaused.value
                  : content.statusInProgress.value
              }
              isLoading={!isPaused}
            />
            {isPaused ? (
              <IconButton
                label={content.resumeJob.value}
                disabled={isBusy}
                onClick={() => onResume(job.jobId)}
              >
                <Play className="size-3.5" />
              </IconButton>
            ) : (
              <IconButton
                label={content.pauseJob.value}
                disabled={isBusy}
                onClick={() => onPause(job.jobId)}
              >
                <Pause className="size-3.5" />
              </IconButton>
            )}
            <IconButton
              label={content.cancelJob.value}
              tone="error"
              disabled={isBusy}
              onClick={() => onStop(job.jobId)}
            >
              <X className="size-3.5" />
            </IconButton>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <LocaleFlow source={defaultLocale} targets={targetLocales} />
          <span className="text-sm text-neutral">
            {tasks.length > 0 &&
              `${content.itemsProgress({
                processed: formatNumber(completedCount),
                total: formatNumber(tasks.length),
              })} · `}
            <span className="font-medium text-text">{percentage}%</span>
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={
            content.translationJobProgress({
              jobId: job.jobId,
              percentage,
            }).value
          }
          className="h-2 w-full overflow-hidden rounded-full bg-neutral/10"
        >
          <div
            aria-hidden="true"
            className={cn(
              'h-full rounded-full transition-all duration-500 ease-out',
              isPaused ? 'bg-warning' : 'bg-success'
            )}
            style={{ width: `${Math.max(3, percentage)}%` }}
          />
        </div>

        {isRichProgress(job.progress) &&
          job.progress.errorCode === 'AI_CREDITS_EXHAUSTED' && (
            <p className="text-xs text-error">{content.aiCreditsExhausted}</p>
          )}

        {tasks.length > 0 && (
          <div className="rounded-xl border border-neutral/15 p-3">
            <span className="text-sm font-semibold">{content.liveLog}</span>
            <ul className="mt-1 flex max-h-36 flex-col overflow-y-auto">
              {tasks.map((task) => (
                <TaskRow
                  key={task.dictionaryId}
                  task={task}
                  isCancelled={isStopping}
                />
              ))}
            </ul>
          </div>
        )}
      </Container>
    );
  }
);

// ─── Recent activity row ──────────────────────────────────────────────────────

const RecentActivityRow: FC<{
  item: RecentActivityItem;
  defaultLocale?: string;
  onRetry: (jobId: string) => void;
}> = memo(({ item, defaultLocale, onRetry }) => {
  const content = useIntlayer('translation-status-aside');
  const { locale } = useLocale();
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const statusLabel = {
    completed: content.statusCompleted.value,
    failed: content.statusFailed.value,
    cancelled: content.statusCancelled.value,
  }[item.status];

  return (
    <li className="flex items-center gap-3 px-3 py-3">
      <ActivityIcon Icon={Database} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-semibold">
          {item.kind === 'database'
            ? content.databaseRecordChanged
            : content.dictionaryUpdated}
        </span>
        <span className="truncate text-xs text-neutral">
          <span className="font-mono">{item.subtitle}</span>
          {item.targetLocales.length > 0 && (
            <span dir="ltr" className="uppercase">
              {' · '}
              {defaultLocale ? `${defaultLocale} → ` : ''}
              {item.targetLocales.join(', ')}
            </span>
          )}
        </span>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <div className="flex items-center gap-1">
          {item.retryJobId && (
            <IconButton
              label={content.retryJob.value}
              onClick={() => onRetry(item.retryJobId as string)}
            >
              <RefreshCw className="size-3.5" />
            </IconButton>
          )}
          <StatusBadge status={item.status} label={statusLabel} />
        </div>
        {item.updatedAt > 0 && (
          <span className="text-xs text-neutral">
            {dateFormat.format(item.updatedAt)}
          </span>
        )}
      </div>
    </li>
  );
});

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * Translation Status side panel: live translation jobs, the automatic
 * translation settings and the latest finished runs. Mounted only when the
 * project has Auto-fill on push enabled (see the dashboard navbar).
 */
export const TranslationStatusAside: FC = () => {
  const content = useIntlayer('translation-status-aside');
  const { session } = useSession();
  const { mutateAsync: fillAll, isPending: isFilling } =
    useFillAllTranslations();
  const { mutate: updateProject, isPending: isUpdatingProject } =
    useUpdateProject();
  const { mutateAsync: stopJob } = useStopTranslationJob();
  const { mutateAsync: pauseJob } = usePauseTranslationJob();
  const { mutateAsync: resumeJob } = useResumeTranslationJob();
  const { toast } = useToast();

  // Fill options
  const [fillMode, setFillMode] = useState<'complete' | 'review'>('complete');
  const [selectSpecific, setSelectSpecific] = useState(false);
  const [dictionarySearch, setDictionarySearch] = useState('');
  const [selectedDictionaryIds, setSelectedDictionaryIds] = useState<
    Set<string>
  >(new Set());
  const [showAllRecent, setShowAllRecent] = useState(false);

  const { data: dictionariesData, isLoading: isLoadingDictionaries } =
    useGetDictionariesIndex();
  const allDictionaries = listIndexedDictionaries(dictionariesData?.data);
  const filteredDictionaries = allDictionaries.filter((dictionary) =>
    dictionary.key.toLowerCase().includes(dictionarySearch.toLowerCase())
  );

  /**
   * Live job state, fed by the shared SSE store — the same data powers the
   * TranslationStatusBar in the dashboard layout.
   */
  const {
    visibleJobs,
    archivedJobs,
    runningJobs,
    hasConnectionError,
    restoreJob,
    setPendingAction,
    completePendingAction,
    clearPendingAction,
  } = useTranslationJobs();
  // Translations of the database records, live on the database events stream
  const { runningJobs: databaseRunningJobs, recentJobs: databaseRecentJobs } =
    useDatabaseTranslationJobs();

  const {
    toggle: togglePanel,
    close: closePanel,
    isOpen: checkIsOpen,
  } = useDashboardRightPanel();
  useRegisterDashboardRightPanel(DashboardRightPanelId.TranslationStatus);
  const isOpen = checkIsOpen(DashboardRightPanelId.TranslationStatus);
  const portalTarget = useDashboardRightPanelContainer();
  const [lastSeenTimestamp, setLastSeenTimestamp] = useState(0);
  const latestChangeTimestamp = Math.max(
    0,
    ...visibleJobs
      .filter((job) => ['completed', 'failed'].includes(job.state))
      .map((job) => job.updatedAt ?? 0),
    ...databaseRecentJobs.map((job) => new Date(job.updatedAt).getTime())
  );
  const hasUnseenChanges = latestChangeTimestamp > lastSeenTimestamp;

  // Everything finished while the panel is open has been seen
  if (isOpen && hasUnseenChanges) setLastSeenTimestamp(latestChangeTimestamp);

  const { project } = session ?? {};
  const isProjectAdmin = isSettingsAdmin('project', session?.roles);
  const projectLocales =
    project?.configuration?.internationalization?.locales ?? [];
  const defaultLocale =
    project?.configuration?.internationalization?.defaultLocale;
  const access = useDictionaryAccess();
  const targetLocales = projectLocales.filter(
    (projectLocale) =>
      projectLocale !== defaultLocale &&
      !access.lockedLocales.includes(projectLocale)
  );
  const canTranslate = access.write !== 'none';

  /** A member only controls the jobs writing the locales they may write. */
  const getCanControlJob = (job: TranslationJob): boolean =>
    canTranslate &&
    !job.data?.targetLocales?.some((targetLocale) =>
      access.lockedLocales.includes(targetLocale)
    );

  // ── Optimistic action helper ──────────────────────────────────────────────

  const withOptimistic = useCallback(
    async (
      jobId: string,
      action: TranslationJobPendingAction,
      call: () => Promise<unknown>
    ) => {
      setPendingAction(jobId, action);
      try {
        await call();
        completePendingAction(jobId, action);
      } catch {
        clearPendingAction(jobId);
      }
    },
    [setPendingAction, completePendingAction, clearPendingAction]
  );

  // ── Per-job handlers ──────────────────────────────────────────────────────

  const handleStop = useCallback(
    (jobId: string) => withOptimistic(jobId, 'stopping', () => stopJob(jobId)),
    [stopJob, withOptimistic]
  );

  const handlePause = useCallback(
    (jobId: string) => withOptimistic(jobId, 'pausing', () => pauseJob(jobId)),
    [pauseJob, withOptimistic]
  );

  const handleResume = useCallback(
    (jobId: string) =>
      withOptimistic(jobId, 'resuming', () => resumeJob(jobId)),
    [resumeJob, withOptimistic]
  );

  const handleRetry = useCallback(
    async (jobId: string) => {
      const backendUrl = import.meta.env.VITE_BACKEND_URL;
      try {
        await fetch(`${backendUrl}/api/translate/${jobId}/restart`, {
          method: 'POST',
          credentials: 'include',
        });
        // Un-archive so the new job is visible in the main list
        restoreJob(jobId);
      } catch {
        /* ignore */
      }
    },
    [restoreJob]
  );

  const handleFillAll = useCallback(async () => {
    if (targetLocales.length === 0) return;
    const dictionaryIds =
      selectSpecific && selectedDictionaryIds.size > 0
        ? [...selectedDictionaryIds]
        : undefined;
    const result = await fillAll({
      targetLocales,
      mode: fillMode,
      dictionaryIds,
    });

    if (result?.message === 'All dictionaries are already translated') {
      toast({
        title: content.allDictionariesAlreadyTranslated.value,
        variant: 'success',
      });
    }
  }, [
    fillAll,
    targetLocales,
    fillMode,
    selectSpecific,
    selectedDictionaryIds,
    toast,
    content.allDictionariesAlreadyTranslated.value,
  ]);

  // ── Derived data ──────────────────────────────────────────────────────────

  const isProcessing = runningJobs.length > 0 || databaseRunningJobs.length > 0;
  const activeJobCount = runningJobs.length + databaseRunningJobs.length;

  /** Finished dictionary and database translations, newest first. */
  const recentItems: RecentActivityItem[] = [
    ...[...visibleJobs, ...archivedJobs]
      .filter((job) => !isJobRunning(job))
      .map((job) => toRecentItem(job, getCanControlJob(job))),
    ...databaseRecentJobs.flatMap((job): RecentActivityItem[] => {
      const status = DATABASE_STATUS_TO_ACTIVITY[job.status];
      return status
        ? [
            {
              id: job.id,
              kind: 'database',
              subtitle: job.table ?? '',
              targetLocales: Object.keys(job.progressByLocale ?? {}),
              status,
              updatedAt: new Date(job.updatedAt).getTime(),
            },
          ]
        : [];
    }),
  ].sort((a, b) => b.updatedAt - a.updatedAt);
  const displayedRecentItems = showAllRecent
    ? recentItems
    : recentItems.slice(0, COLLAPSED_RECENT_COUNT);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <PopoverStatic identifier="translation-status">
        <Button
          onClick={() => togglePanel(DashboardRightPanelId.TranslationStatus)}
          type="button"
          variant="hoverable"
          label={content.translationStatus.value}
          Icon={Zap}
          isLoading={isProcessing}
          disabled={false}
          size="icon-lg"
          isActive={isOpen}
        >
          <div className="relative">
            {hasUnseenChanges && (
              <span className="absolute -inset-e-1 -top-1 h-3 w-3 rounded-full bg-error ring-2" />
            )}
          </div>
        </Button>

        <PopoverStatic.Detail identifier="translation-status" xAlign="end">
          <span className="flex gap-4 py-2 ps-4 pe-2 text-sm text-nowrap text-text">
            {content.translationStatusButtonDescription}
          </span>
        </PopoverStatic.Detail>
      </PopoverStatic>

      {isOpen &&
        portalTarget &&
        createPortal(
          <div className="flex h-full flex-col gap-6 overflow-auto p-5">
            {/* ── Header ── */}
            <header className="flex flex-col gap-2 border-b border-neutral/15 pb-4">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold">{content.panelTitle}</h2>
                <StatusBadge
                  status="running"
                  label={content.watchingChanges.value}
                />
                <button
                  type="button"
                  onClick={closePanel}
                  title={content.closePanel.value}
                  aria-label={content.closePanel.value}
                  className="ms-auto rounded p-1 text-neutral transition-colors hover:bg-neutral/10"
                >
                  <X className="size-5" />
                </button>
              </div>
              <p className="text-sm text-neutral">{content.panelDescription}</p>
            </header>

            {hasConnectionError && (
              <div className="flex items-center gap-2 rounded-md bg-card p-3 text-sm text-warning">
                <AlertCircle className="size-5" />
                {content.connectionLostReconnecting}
              </div>
            )}

            {/* ── Current activity ── */}
            <section
              className="flex flex-col gap-3"
              aria-label={content.currentActivity.value}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">
                  {content.currentActivity}
                </h3>
                {activeJobCount > 0 && (
                  <span className="text-sm text-neutral">
                    {content.activeJobCount({ count: activeJobCount })}
                  </span>
                )}
              </div>

              {!isProcessing ? (
                <EmptyState
                  size="sm"
                  glyph="languages"
                  title={content.noCurrentActivity}
                  description={content.noCurrentActivityDescription}
                />
              ) : (
                <>
                  {runningJobs.map((job) => (
                    <ActivityCard
                      key={job.jobId}
                      job={job}
                      defaultLocale={defaultLocale}
                      fallbackTargetLocales={targetLocales}
                      onStop={handleStop}
                      onPause={handlePause}
                      onResume={handleResume}
                      canControl={getCanControlJob(job)}
                    />
                  ))}
                  {databaseRunningJobs.map((job) => (
                    <JobProgress key={job.id} job={job} />
                  ))}
                </>
              )}
            </section>

            {/* ── Automatic translation ── */}
            <section className="flex flex-col gap-3">
              <h3 className="text-base font-bold">
                {content.automaticTranslation}
              </h3>

              <Container
                background="none"
                border
                borderColor="neutral"
                roundedSize="2xl"
                className="flex flex-col gap-4 p-4"
              >
                {/* Auto-sized label column keeps both selectors aligned */}
                <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-4">
                  <span className="text-sm font-semibold">
                    {content.modeLabel}
                  </span>
                  <SwitchSelector
                    choices={[
                      { content: content.modeFillMissing, value: 'complete' },
                      { content: content.modeAuditAll, value: 'review' },
                    ]}
                    value={fillMode}
                    onChange={(value) =>
                      setFillMode(value as 'complete' | 'review')
                    }
                    shape="squircle"
                    size="sm"
                    className="flex-1"
                  />

                  <span className="text-sm font-semibold">
                    {content.dictionariesLabel}
                  </span>
                  <SwitchSelector
                    choices={[
                      { content: content.allDictionaries, value: false },
                      { content: content.selectSpecific, value: true },
                    ]}
                    value={selectSpecific}
                    onChange={setSelectSpecific}
                    shape="squircle"
                    size="sm"
                    className="flex-1"
                  />
                </div>

                {selectSpecific && (
                  <div className="flex flex-col gap-2">
                    <SearchInput
                      placeholder={content.searchDictionaries.value}
                      value={dictionarySearch}
                      onChange={(event) =>
                        setDictionarySearch(event.target.value)
                      }
                    />
                    <Container
                      background="none"
                      border
                      borderColor="card"
                      roundedSize="lg"
                      padding="md"
                      className="flex max-h-40 flex-col gap-2 overflow-y-auto"
                    >
                      {isLoadingDictionaries ? (
                        <div className="flex items-center justify-center py-4">
                          <Loader className="size-4" />
                        </div>
                      ) : filteredDictionaries.length === 0 ? (
                        <span className="py-2 text-center text-xs text-neutral">
                          {content.noDictionariesFound}
                        </span>
                      ) : (
                        filteredDictionaries.map((dictionary) => (
                          <Checkbox
                            key={dictionary.id}
                            id={`dict-${dictionary.id}`}
                            name={`dict-${dictionary.id}`}
                            size="sm"
                            color="text"
                            checked={selectedDictionaryIds.has(dictionary.id)}
                            onChange={() =>
                              setSelectedDictionaryIds((previousIds) => {
                                const nextIds = new Set(previousIds);
                                if (!nextIds.delete(dictionary.id)) {
                                  nextIds.add(dictionary.id);
                                }
                                return nextIds;
                              })
                            }
                            label={dictionary.key}
                            labelClassName="font-mono font-normal px-2 py-0.5 text-xs"
                          />
                        ))
                      )}
                    </Container>
                  </div>
                )}

                {/* Auto-run on changes = the project's Auto-fill on push */}
                <div className="flex items-center gap-3 border-t border-neutral/15 pt-4">
                  <Zap className="size-4 shrink-0 text-neutral" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-semibold">
                      {content.autoRunTitle}
                    </span>
                    <span className="text-xs text-neutral">
                      {content.autoRunDescription}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked
                    aria-label={content.autoRunTitle.value}
                    disabled={!isProjectAdmin || isUpdatingProject}
                    onClick={() => {
                      updateProject({ autoFill: false });
                      closePanel();
                    }}
                    className="flex h-6 w-11 shrink-0 items-center justify-end rounded-full bg-text px-0.5 transition-opacity disabled:opacity-50"
                  >
                    <span className="size-5 rounded-full bg-background" />
                  </button>
                </div>
              </Container>

              <div className="flex gap-3">
                <Button
                  onClick={handleFillAll}
                  isLoading={isFilling}
                  disabled={
                    isFilling ||
                    !canTranslate ||
                    targetLocales.length === 0 ||
                    (selectSpecific && selectedDictionaryIds.size === 0)
                  }
                  Icon={WandSparkles}
                  label={content.runTranslationNow.value}
                  variant="default"
                  size="md"
                  color="text"
                  className="flex-1"
                >
                  {content.runTranslationNow}
                </Button>
                <Link
                  to="/projects"
                  hash="ai"
                  label={content.translationSettings.value}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral/30 px-3 text-sm font-medium transition-colors hover:bg-neutral/10"
                >
                  <Settings className="size-4" />
                  {content.translationSettings}
                </Link>
              </div>
              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-neutral">
                <WandSparkles className="size-3.5" />
                {content.fillAllTranslationsDescription}
              </p>
            </section>

            {/* ── Recent activity ── */}
            <section
              className="flex flex-col gap-3 border-t border-neutral/15 pt-4"
              aria-label={content.recentActivity.value}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">
                  {content.recentActivity}
                </h3>
                {recentItems.length > COLLAPSED_RECENT_COUNT && (
                  <button
                    type="button"
                    onClick={() => setShowAllRecent((previous) => !previous)}
                    className="text-sm font-medium text-neutral transition-colors hover:text-text"
                  >
                    {showAllRecent ? content.showLess : content.viewAll}
                  </button>
                )}
              </div>

              {recentItems.length === 0 ? (
                <EmptyState
                  size="sm"
                  glyph="clock"
                  title={content.noRecentActivity}
                />
              ) : (
                <ul className="divide-y divide-neutral/15 rounded-2xl border border-neutral/20">
                  {displayedRecentItems.map((item) => (
                    <RecentActivityRow
                      key={`${item.kind}-${item.id}`}
                      item={item}
                      defaultLocale={defaultLocale}
                      onRetry={handleRetry}
                    />
                  ))}
                </ul>
              )}
            </section>
          </div>,
          portalTarget
        )}
    </>
  );
};
