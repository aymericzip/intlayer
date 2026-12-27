import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { useSession } from '@intlayer/design-system/api';
import { ChevronRight, Pause } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  DashboardRightPanelId,
  useDashboardRightPanel,
} from '#hooks/useDashboardRightPanel';
import { useDatabaseTranslationJobs } from '#hooks/useDatabaseTranslationJobs';
import {
  getJobPercentage,
  isRichProgress,
  useTranslationJobs,
} from '#hooks/useTranslationJobs';

/**
 * Slim live-translation progress bar pinned at the bottom of the dashboard
 * main content. Fed by the same SSE stores as the TranslationStatusAside
 * drawer (dictionaries and database records); clicking it opens the drawer
 * with the full detail.
 *
 * Rendered only while at least one translation job is running and the
 * project has Auto-fill on push enabled.
 */
export const TranslationStatusBar: FC = () => {
  const content = useIntlayer('translation-status-bar');
  const { session } = useSession();
  const { runningJobs } = useTranslationJobs();
  const { runningJobs: databaseRunningJobs } = useDatabaseTranslationJobs();
  const { open: openPanel } = useDashboardRightPanel();
  const runningCount = runningJobs.length + databaseRunningJobs.length;

  // The drawer it opens only exists with Auto-fill on push
  if (runningCount === 0 || !session?.project?.autoFill) return null;

  // Dictionaries and database records share the bar
  const percentage =
    (runningJobs.reduce((sum, job) => sum + getJobPercentage(job.progress), 0) +
      databaseRunningJobs.reduce(
        (sum, job) =>
          sum + (job.total > 0 ? (job.processed / job.total) * 100 : 0),
        0
      )) /
    runningCount;

  const isPaused =
    runningJobs.every(
      (job) => job.isPaused || job.pendingAction === 'pausing'
    ) && databaseRunningJobs.every((job) => job.status === 'paused');

  /** Dictionaries currently being translated across every running job */
  const activeTasks = runningJobs.flatMap((job) =>
    isRichProgress(job.progress)
      ? (job.progress.tasks ?? []).filter((task) => task.state === 'active')
      : []
  );

  /** Labels of the running work: dictionaries, then database tables. */
  const activeLabels = [
    ...activeTasks.map((task) =>
      task.currentLocale
        ? `${task.dictionaryKey} (${task.currentLocale})`
        : task.dictionaryKey
    ),
    ...databaseRunningJobs.flatMap((job) => (job.table ? [job.table] : [])),
  ];
  const displayedLabels = activeLabels.slice(0, 2);
  const hiddenLabelCount = activeLabels.length - displayedLabels.length;

  return (
    <button
      type="button"
      onClick={() => openPanel(DashboardRightPanelId.TranslationStatus)}
      aria-label={content.openTranslationStatus.value}
      className="group relative flex w-full shrink-0 rtl-mirror-icons items-center gap-3 border-t border-neutral/20 bg-background px-4 py-1.5 text-start transition-colors hover:bg-neutral/5"
    >
      {/* Progress track */}
      <div
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={content.translationProgress.value}
        className="absolute inset-x-0 top-0 h-0.5 bg-neutral/10"
      >
        <div
          aria-hidden="true"
          className={cn(
            'h-full transition-all duration-500 ease-out',
            isPaused ? 'bg-warning' : 'bg-blue-500'
          )}
          style={{ width: `${Math.max(2, percentage)}%` }}
        />
      </div>

      {/* Status icon */}
      {isPaused ? (
        <Pause className="size-3.5 shrink-0 text-warning" />
      ) : (
        <Loader className="size-3.5 shrink-0" />
      )}

      {/* Label + current dictionaries */}
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className="shrink-0 text-xs font-medium text-text">
          {content.statusText(isPaused)}
        </span>
        {displayedLabels.length > 0 && (
          <span className="truncate font-mono text-xs text-neutral-500">
            {displayedLabels.join(', ')}
            {hiddenLabelCount > 0 ? ` +${hiddenLabelCount}` : ''}
          </span>
        )}
      </span>

      {/* Percentage + open hint */}
      <span className="flex shrink-0 items-center gap-1 text-xs text-neutral-500">
        <span className="font-mono">
          <AnimatedNumber value={Math.round(percentage)} />%
        </span>
        <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
      </span>
    </button>
  );
};
