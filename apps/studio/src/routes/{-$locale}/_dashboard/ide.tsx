import { useGithubToken, useSession } from '@intlayer/design-system/api';
import { Container } from '@intlayer/design-system/container';
import {
  App_Dashboard,
  App_Dashboard_IDE,
  App_Dashboard_IDE_Path,
  App_Dashboard_Projects_Path,
  Website_Domain,
} from '@intlayer/design-system/routes';
import { buildBreadcrumbsJsonLd } from '@intlayer/design-system/structured-data';
import { createFileRoute } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { FolderOpen, GitBranch } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useTheme } from '#/providers/ThemeProvider';
import { AuthenticationBarrier } from '#components/Auth/AuthenticationBarrier/AuthenticationBarrier';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';

export const Route = createFileRoute('/{-$locale}/_dashboard/ide')({
  component: IDEPage,
  loader: async ({ params }) => {
    const { locale } = params;

    return { content: await getIntlayer('ide-dashboard-page', locale) };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale } = params;
    const path = App_Dashboard_IDE;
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
        {
          name: 'keywords',
          content: content.metadata.keywords.join(', '),
        },
      ],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify(
            buildBreadcrumbsJsonLd({
              breadcrumbs: [
                {
                  name: 'Dashboard',
                  url: getLocalizedUrl(App_Dashboard, locale),
                },
                {
                  name: 'IDE',
                  url: getLocalizedUrl(App_Dashboard_IDE_Path, locale),
                },
              ],
              domain: Website_Domain,
            })
          ),
        },
      ],
    };
  },
});

function IDEPage() {
  const {
    title,
    noProject,
    noGithubRepo,
    noGithubRepoDescription,
    connectRepositoryLink,
    iframeTitle,
  } = useIntlayer('ide-dashboard-page');
  const { locale } = useLocale();
  const { resolvedTheme } = useTheme();
  const { session } = useSession();
  const { project } = session ?? {};

  const connectedRepository = project?.repository ?? null;
  const isGithub = connectedRepository?.provider === 'github';

  const { data: githubTokenData } = useGithubToken({
    enabled: isGithub && !connectedRepository?.token,
  });

  const token = connectedRepository?.token || githubTokenData?.data?.token;

  const iframeRef = useRef<HTMLIFrameElement>(null);

  /** Hands the token to the IDE iframe, only on its configured origin. */
  const sendTokenToIDE = () => {
    const targetOrigin = import.meta.env.VITE_IDE_URL;
    if (!token || !targetOrigin || !iframeRef.current) return;

    iframeRef.current.contentWindow?.postMessage(
      { type: 'INTLAYER_SET_TOKEN', token },
      targetOrigin
    );
  };

  // oxlint-disable-next-line react/exhaustive-deps -- resend only when the token changes
  useEffect(() => {
    sendTokenToIDE();
  }, [token]);

  return (
    <AuthenticationBarrier accessRule="authenticated" locale={locale}>
      <DashboardContentLayout title={title}>
        <div className="flex w-full flex-1 flex-col items-center p-2">
          {!project ? (
            <EmptyState
              Icon={FolderOpen}
              title={noProject}
              className="size-full justify-center"
            />
          ) : !isGithub || !connectedRepository ? (
            <EmptyState
              Icon={GitBranch}
              title={noGithubRepo}
              description={noGithubRepoDescription}
              className="size-full justify-center"
            >
              <Link
                to={`${App_Dashboard_Projects_Path}#repository`}
                label={connectRepositoryLink.label.value}
                variant="button"
                color="text"
              >
                {connectRepositoryLink.text}
              </Link>
            </EmptyState>
          ) : (
            <Container
              roundedSize="2xl"
              border
              borderColor="neutral"
              className="relative z-0 size-full min-h-0 flex-1 flex-col overflow-hidden rounded-t-xl bg-background"
            >
              <iframe
                ref={iframeRef}
                src={`${import.meta.env.VITE_IDE_URL}/${connectedRepository.owner}/${connectedRepository.repository}?file=${connectedRepository.configFilePath || 'intlayer.config.ts'}&theme=${resolvedTheme}`}
                title={`${iframeTitle} ${connectedRepository.owner}/${connectedRepository.repository}`}
                className="size-full"
                onLoad={sendTokenToIDE}
                sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
                loading="lazy"
              />
            </Container>
          )}
        </div>
      </DashboardContentLayout>
    </AuthenticationBarrier>
  );
}
