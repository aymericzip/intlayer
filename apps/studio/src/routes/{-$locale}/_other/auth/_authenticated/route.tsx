import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useLocale } from 'react-intlayer';
import { AuthenticationBarrier } from '#components/Auth/AuthenticationBarrier/AuthenticationBarrier';
import { AuthLayout } from '#components/Auth/AuthPanel';

export const Route = createFileRoute('/{-$locale}/_other/auth/_authenticated')({
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { locale } = useLocale();

  return (
    <AuthenticationBarrier accessRule="authenticated" locale={locale}>
      <AuthLayout>
        <Outlet />
      </AuthLayout>
    </AuthenticationBarrier>
  );
}
