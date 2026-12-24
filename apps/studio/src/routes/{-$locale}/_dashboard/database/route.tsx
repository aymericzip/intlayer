import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/{-$locale}/_dashboard/database')({
  staticData: { accessRule: 'project-required' },
});
