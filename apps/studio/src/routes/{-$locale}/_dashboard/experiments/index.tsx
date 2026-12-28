import { useGetExperiments, useSession } from '@intlayer/design-system/api';
import { App_Dashboard_Experiments_Path } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { useState } from 'react';
import { getDatabaseHead } from '#components/Database/databaseHead';
import { EmptyExperiments } from '#components/Experiments/EmptyExperiments';
import {
  canWriteExperiments,
  ExperimentLayout,
} from '#components/Experiments/ExperimentLayout';
import { ExperimentList } from '#components/Experiments/ExperimentList';
import { ExperimentListSkeleton } from '#components/Experiments/ExperimentSkeletons';
import { ExperimentCreationModal } from '#components/Experiments/ExperimentWizard/ExperimentCreationModal';
import { PageError } from '#components/PageStates/PageStates';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';

type ExperimentsSearch = {
  /** Opens the creation modal with the page. */
  create?: boolean;
  /** Flag preselected in the creation modal. */
  flag?: string;
};

export const Route = createFileRoute('/{-$locale}/_dashboard/experiments/')({
  component: ExperimentsPage,
  validateSearch: (search: Record<string, unknown>): ExperimentsSearch => ({
    ...(search.create === true && { create: true }),
    ...(typeof search.flag === 'string' && { flag: search.flag }),
  }),
  // Strings only: the dictionary holds functions (`insert()`), which the SSR
  // payload cannot serialize
  loader: async ({ params }) => {
    const { list } = await getIntlayer('experiments-pages', params.locale);

    return { metadata: { title: list.title, description: list.description } };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) =>
    loaderData
      ? getDatabaseHead(
          App_Dashboard_Experiments_Path,
          params.locale,
          loaderData.metadata
        )
      : {},
});

function ExperimentsPage() {
  const { session } = useSession();
  const experimentsQuery = useGetExperiments();
  const experiments = experimentsQuery.data?.data ?? [];
  const canWrite = canWriteExperiments(session?.permissions);
  const navigate = useLocalizedNavigate();
  const { create: isCreationRequested = false, flag } = Route.useSearch();
  const [isCreationOpen, setIsCreationOpen] = useState(isCreationRequested);

  const openCreation = () => setIsCreationOpen(true);

  const closeCreation = () => {
    setIsCreationOpen(false);

    // A reload must not open the modal again
    if (isCreationRequested) {
      navigate({ to: App_Dashboard_Experiments_Path, replace: true });
    }
  };

  const renderExperiments = () => {
    if (experimentsQuery.isPending) return <ExperimentListSkeleton />;

    if (experimentsQuery.isError) {
      return (
        <div className="flex flex-1 flex-col px-4 md:px-10">
          <PageError onRetry={() => experimentsQuery.refetch()} />
        </div>
      );
    }

    if (experiments.length === 0) {
      return (
        <div className="flex flex-1 flex-col px-4 md:px-10">
          <EmptyExperiments canWrite={canWrite} onCreate={openCreation} />
        </div>
      );
    }

    return (
      <ExperimentList
        experiments={experiments}
        canWrite={canWrite}
        onCreate={openCreation}
      />
    );
  };

  return (
    <ExperimentLayout>
      {renderExperiments()}
      {canWrite && (
        <ExperimentCreationModal
          isOpen={isCreationOpen}
          onClose={closeCreation}
          initialFlagKey={flag}
        />
      )}
    </ExperimentLayout>
  );
}
