import type {
  VisitorFilter,
  AudienceRange,
} from '@intlayer/backend-contract/analytics';
import { useGetPageFlow } from '@intlayer/design-system/api';
import { PageFlow as PageFlowChart } from '@intlayer/design-system/page-flow';
import { useState } from 'react';

type PageFlowProps = {
  range: AudienceRange;
  /** Visitors to keep, everyone but the team by default. */
  visitors?: VisitorFilter;
  pageOptions: string[];
  locale: string;
};

/** Fetches the selected report for the shared page-flow chart. */
export const PageFlow = ({
  range,
  visitors,
  pageOptions,
  locale,
}: PageFlowProps) => {
  const [startUrl, setStartUrl] = useState('/');
  const { data, isLoading, isPlaceholderData } = useGetPageFlow(
    range,
    startUrl,
    {
      refetchInterval: range === 'live' ? 15_000 : false,
    },
    visitors
  );

  return (
    <PageFlowChart
      flow={data?.data ?? undefined}
      isLoading={isLoading}
      isPlaceholderData={isPlaceholderData}
      startUrl={startUrl}
      onStartUrlChange={setStartUrl}
      pageOptions={pageOptions}
      locale={locale}
    />
  );
};
