import { getAppExperimentRoute } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { getDatabaseHead } from '#components/Database/databaseHead';
import {
  ExperimentDetailLayout,
  useCurrentExperiment,
} from '#components/Experiments/ExperimentDetailLayout';
import { ExperimentSetupView } from '#components/Experiments/ExperimentSetupView';

export const Route = createFileRoute(
  '/{-$locale}/_dashboard/experiments/$experimentKey/setup'
)({
  component: ExperimentRoute,
  // Strings only: the dictionary holds functions (`insert()`), which the SSR
  // payload cannot serialize
  loader: async ({ params }) => {
    const { detail } = await getIntlayer('experiments-pages', params.locale);

    return {
      metadata: { title: detail.title, description: detail.description },
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) =>
    loaderData
      ? getDatabaseHead(
          getAppExperimentRoute(params.experimentKey, 'setup'),
          params.locale,
          {
            title: `${params.experimentKey} | ${loaderData.metadata.title}`,
            description: loaderData.metadata.description,
          }
        )
      : {},
});

const ExperimentView = () => (
  <ExperimentSetupView experiment={useCurrentExperiment()} />
);

function ExperimentRoute() {
  const { experimentKey } = Route.useParams();

  return (
    <ExperimentDetailLayout experimentKey={experimentKey} tab="setup">
      <ExperimentView />
    </ExperimentDetailLayout>
  );
}
