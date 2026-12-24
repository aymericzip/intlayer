import { createFileRoute, Outlet } from '@tanstack/react-router';
import { AuthLayout } from '#components/Auth/AuthPanel';

export const Route = createFileRoute('/{-$locale}/_other/auth/_authentication')(
  {
    component: NotAuthenticatedLayout,
  }
);

function NotAuthenticatedLayout() {
  return (
    <AuthLayout>
      <Outlet />
    </AuthLayout>
  );
}
