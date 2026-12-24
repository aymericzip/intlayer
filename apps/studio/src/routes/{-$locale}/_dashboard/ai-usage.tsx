import { createFileRoute, redirect } from '@tanstack/react-router';

/** Former page of the AI usage, now in the settings of the project. */
export const Route = createFileRoute('/{-$locale}/_dashboard/ai-usage')({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: '/{-$locale}/projects',
      params: { locale: params.locale },
      hash: 'usage',
    });
  },
});
