import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/{-$locale}/_dashboard/experiments')({
  staticData: { accessRule: 'project-required' },
});
