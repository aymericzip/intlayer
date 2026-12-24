import {
  App_Auth_SignIn_Path,
  App_Init_Path,
} from '@intlayer/design-system/routes';
import { createFileRoute, redirect } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { useIntlayer } from 'react-intlayer';
import { AuthLayout } from '#components/Auth/AuthPanel';
import { SignUpForm } from '#components/Auth/SignUp';
import { setupStatusQueryOptions } from '#utils/setupStatus';

export const Route = createFileRoute('/{-$locale}/init')({
  beforeLoad: async ({ context, params }) => {
    // The init flow only exists while a self-hosted instance still needs its
    // first super-admin. Once an admin exists (or on the hosted cloud), fall
    // back to the standard sign-in page.
    const isSetupRequired = await context.queryClient.query(
      setupStatusQueryOptions
    );

    if (!isSetupRequired) {
      throw redirect({
        to: `/{-$locale}${App_Auth_SignIn_Path}`,
        params: { locale: params.locale },
      });
    }
  },
  component: SetupPage,
  loader: async ({ params }) => {
    const { locale } = params;

    return { content: await getIntlayer('setup-page', locale) };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale } = params;
    const path = App_Init_Path;
    const { content } = loaderData;

    return {
      links: [
        { rel: 'canonical', href: getLocalizedUrl(path, locale) },
        ...localeMap(({ locale: mapLocale }) => ({
          rel: 'alternate',
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),
        {
          rel: 'alternate',
          hrefLang: 'x-default',
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: content.metadata.title },
        {
          name: 'description',
          content: content.metadata.description,
        },
        { name: 'robots', content: 'noindex, nofollow' },
      ],
    };
  },
});

/** The very first account of an instance becomes its super admin. */
function SetupPage() {
  const { title, description } = useIntlayer('setup-page');

  return (
    <main className="flex min-h-dvh flex-col">
      <AuthLayout>
        <SignUpForm title={title} description={description} />
      </AuthLayout>
    </main>
  );
}
