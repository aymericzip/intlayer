import type { ExperimentAPI } from '@intlayer/backend-contract/experiment';
import { useGetExperiment } from '@intlayer/design-system/api';
import {
  ArrowLeft,
  Clock,
  FileText,
  Flag,
  ChartLine as LineChart,
  Settings2,
} from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import {
  App_Dashboard_Experiments_Path,
  App_Dashboard_Flags_Path,
  getAppExperimentRoute,
} from '@intlayer/design-system/routes';
import { createContext, type FC, type ReactNode, useContext } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  DatabaseTabs,
  databaseTabClassName,
} from '#components/Database/DatabaseTabs';
import { Link } from '#components/Link/Link';
import { PageError } from '#components/PageStates/PageStates';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { ExperimentLayout } from './ExperimentLayout';
import {
  ExperimentHeaderSkeleton,
  ExperimentResultsSkeleton,
  ExperimentTableSkeleton,
} from './ExperimentSkeletons';
import { ExperimentStatusActions } from './ExperimentStatusActions';
import { ExperimentStatusTag } from './ExperimentStatusTag';

export type ExperimentTab = 'results' | 'setup' | 'content' | 'history';

const ExperimentContext = createContext<ExperimentAPI | null>(null);

/** Experiment of the page; only usable under `ExperimentDetailLayout`. */
export const useCurrentExperiment = (): ExperimentAPI => {
  const experiment = useContext(ExperimentContext);

  if (!experiment) {
    throw new Error('useCurrentExperiment needs an ExperimentDetailLayout');
  }

  return experiment;
};

const TAB_ICONS = {
  results: LineChart,
  setup: Settings2,
  content: FileText,
  history: Clock,
} as const satisfies Record<ExperimentTab, typeof Clock>;

type ExperimentDetailLayoutProps = {
  experimentKey: string;
  tab: ExperimentTab;
  children: ReactNode;
};

/** Header (name, status, actions), tabs and content of one experiment. */
export const ExperimentDetailLayout: FC<ExperimentDetailLayoutProps> = ({
  experimentKey,
  tab,
  children,
}) => {
  const content = useIntlayer('experiments-dashboard');
  const navigate = useLocalizedNavigate();
  const experimentQuery = useGetExperiment(experimentKey);
  const experiment = experimentQuery.data?.data;

  const renderBody = () => {
    if (experimentQuery.isPending) {
      return (
        <>
          <ExperimentHeaderSkeleton />
          {tab === 'results' ? (
            <ExperimentResultsSkeleton />
          ) : (
            <ExperimentTableSkeleton columnCount={3} />
          )}
        </>
      );
    }

    if (experimentQuery.isError || !experiment) {
      return (
        <div className="flex flex-1 flex-col px-4 md:px-10">
          <PageError onRetry={() => experimentQuery.refetch()} />
        </div>
      );
    }

    return (
      <ExperimentContext.Provider value={experiment}>
        <div className="flex flex-col gap-4 px-4 md:px-10">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <PopoverHint hint={content.tabs.all} className="shrink-0">
                <Link
                  to={App_Dashboard_Experiments_Path}
                  label={content.tabs.all.value}
                  variant="hoverable"
                  color="text"
                  className="shrink-0 rtl-mirror-icons p-2"
                >
                  <ArrowLeft className="size-5" aria-hidden />
                </Link>
              </PopoverHint>
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <h2 className="truncate text-xl font-medium" dir="auto">
                    {experiment.name}
                  </h2>
                  <ExperimentStatusTag status={experiment.status} />
                </div>
                <Link
                  to={App_Dashboard_Flags_Path}
                  label={`${content.wizard.target.flag.value} ${experiment.flagKey}`}
                  color="text"
                  variant="invisible-link"
                  className="flex w-fit items-center gap-1.5 text-sm text-neutral transition-colors hover:text-text"
                >
                  <Flag className="size-3.5" aria-hidden />
                  <code dir="ltr">{experiment.flagKey}</code>
                </Link>
              </div>
            </div>
            <ExperimentStatusActions
              experiment={experiment}
              onDeleted={() => navigate({ to: App_Dashboard_Experiments_Path })}
            />
          </header>
          <DatabaseTabs
            label={content.tabs.label.value}
            selected={tab}
            className="border-b border-neutral/20 pb-3"
            tabs={(['results', 'setup', 'content', 'history'] as const).map(
              (name) => {
                const Icon = TAB_ICONS[name];

                return (
                  <Link
                    key={name}
                    to={getAppExperimentRoute(experiment.key, name)}
                    label={content.tabs[name].value}
                    color="text"
                    variant="invisible-link"
                    className={databaseTabClassName}
                  >
                    <Icon className="size-4" aria-hidden />
                    {content.tabs[name]}
                  </Link>
                );
              }
            )}
          />
        </div>
        {children}
      </ExperimentContext.Provider>
    );
  };

  return <ExperimentLayout>{renderBody()}</ExperimentLayout>;
};
