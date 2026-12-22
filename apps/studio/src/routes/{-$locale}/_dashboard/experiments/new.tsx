import { App_Dashboard_Experiments_Path } from '@intlayer/design-system/routes';
import { createFileRoute, redirect } from '@tanstack/react-router';

/** Link to the creation modal, which opens over the list of experiments. */
export const Route = createFileRoute('/{-$locale}/_dashboard/experiments/new')({
  validateSearch: (search: Record<string, unknown>): { flag?: string } =>
    typeof search.flag === 'string' ? { flag: search.flag } : {},
  beforeLoad: ({ params, search }) => {
    throw redirect({
      to: `/{-$locale}${App_Dashboard_Experiments_Path}`,
      params: { locale: params.locale },
      search: { create: true, ...search },
    });
  },
});
