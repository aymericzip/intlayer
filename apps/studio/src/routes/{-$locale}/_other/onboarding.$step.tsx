import { App_Onboarding } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { AuthLayout } from '#components/Auth/AuthPanel';
import { OnboardFlow } from '#components/OnboardPage';

type OnboardingSearch = {
  plan?: string;
  period?: string;
  ref?: string;
  promoCode?: string;
  origin?: string;
};

export const Route = createFileRoute('/{-$locale}/_other/onboarding/$step')({
  validateSearch: (search: Record<string, unknown>): OnboardingSearch => ({
    plan: typeof search.plan === 'string' ? search.plan : undefined,
    period: typeof search.period === 'string' ? search.period : undefined,
    ref:
      typeof search.ref === 'string'
        ? search.ref.trim().toUpperCase()
        : undefined,
    promoCode:
      typeof search.promoCode === 'string' ? search.promoCode : undefined,
    origin: typeof search.origin === 'string' ? search.origin : undefined,
  }),
  component: OnboardingPage,
  loader: async ({ params }) => {
    const { locale } = params;

    return { content: await getIntlayer('onboard-page', locale) };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale, step } = params;
    const path = `${App_Onboarding}/${step}`;
    const { content } = loaderData;

    return {
      links: [
        // Canonical link: Points to the current localized page
        { rel: 'canonical', href: getLocalizedUrl(path, locale) },

        // Hreflang: Tell Google about all localized versions
        ...localeMap(({ locale: mapLocale }) => ({
          rel: 'alternate',
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: For users in unmatched languages
        // Define the default fallback locale (usually your primary language)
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
      ],
    };
  },
});

function OnboardingPage() {
  return (
    <AuthLayout>
      <OnboardFlow />
    </AuthLayout>
  );
}
