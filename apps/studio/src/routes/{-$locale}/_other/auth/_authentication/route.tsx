import { SlideTransition } from '@intlayer/design-system/slide-transition';
import {
  createFileRoute,
  Outlet,
  useChildMatches,
} from '@tanstack/react-router';
import { AuthLayout } from '#components/Auth/AuthPanel';

export const Route = createFileRoute('/{-$locale}/_other/auth/_authentication')(
  {
    component: NotAuthenticatedLayout,
  }
);

/** The sign-in page comes first: every other page slides back to it. */
const SIGN_IN_ROUTE_ID = '/{-$locale}/_other/auth/_authentication/login';

function NotAuthenticatedLayout() {
  // Unlike the location, the matches change along with the outlet
  const routeId = useChildMatches({
    select: (matches): string => matches.at(-1)?.routeId ?? '',
  });

  return (
    <AuthLayout>
      <SlideTransition
        stepKey={routeId}
        stepIndex={routeId === SIGN_IN_ROUTE_ID ? 0 : 1}
        className="flex flex-col items-center"
      >
        <Outlet />
      </SlideTransition>
    </AuthLayout>
  );
}
