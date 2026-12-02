import { Avatar } from '@intlayer/design-system/avatar';
import { Container } from '@intlayer/design-system/container';
import { Link } from '@intlayer/design-system/link';
import { PopoverStatic } from '@intlayer/design-system/popover';
import {
  DiscordLogo,
  FacebookLogo,
  GitHubLogo,
  GitLabLogo,
  InstagramLogo,
  LinkedInLogo,
  ProductHuntLogo,
  TiktokLogo,
  XLogo,
  YoutubeLogo,
} from '@intlayer/design-system/social-networks';
import type { AuthorProfile, DocMetadata } from '@intlayer/docs';
import { getLocalizedUrl } from 'intlayer';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { toAbsoluteUrl } from '~/utils/seo';
import { ApplicationShowcaseMessage } from '../ApplicationShowcaseMessage';
import { ApplicationTemplateMessage } from '../ApplicationTemplateMessage';
import { ContributionMessage } from '../ContributionMessage';
import { CopyMarkdownMessage } from '../CopyMarkdownMessage';
import { History } from '../History';
import { MCPMessage } from '../MCPMessage';
import { ScrollWellAndTitle } from '../ScrollWell';
import { SummarizeAI } from '../SummarizeAI/SummarizeAI';
import { TranslatedContentMessage } from '../TranslatedContentMessage';
import { YoutubeVideoMessage } from '../YoutubeVideoMessage';

const getSocialIcon = (url: string, className?: string) => {
  if (url.includes('github.com')) return <GitHubLogo className={className} />;
  if (url.includes('x.com') || url.includes('twitter.com'))
    return <XLogo className={className} />;
  if (url.includes('linkedin.com'))
    return <LinkedInLogo className={className} />;
  if (url.includes('discord.com') || url.includes('discord.gg'))
    return <DiscordLogo className={className} />;
  if (url.includes('youtube.com')) return <YoutubeLogo className={className} />;
  if (url.includes('facebook.com'))
    return <FacebookLogo className={className} />;
  if (url.includes('instagram.com'))
    return <InstagramLogo className={className} />;
  if (url.includes('tiktok.com')) return <TiktokLogo className={className} />;
  if (url.includes('gitlab.com')) return <GitLabLogo className={className} />;
  if (url.includes('producthunt.com'))
    return <ProductHuntLogo className={className} />;
  return null;
};

type DocHeaderProps = Omit<DocMetadata, 'author'> & {
  author?: AuthorProfile;
  baseUpdatedAt?: string;
  history?: {
    version: string;
    date: string;
    changes: string;
  }[];
};

export const DocHeader: FC<DocHeaderProps> = ({
  author,
  updatedAt,
  createdAt,
  url,
  relativeUrl,
  githubUrl,
  youtubeVideo,
  applicationTemplate,
  applicationShowcase,
  baseUpdatedAt,
  history,
}) => {
  const { locale } = useLocale();
  const {
    authorLabel,
    creationLabel,
    lastUpdateLabel,
    authorAvatarAlt,
    authorGithubLabel,
  } = useIntlayer('doc-header');

  /**
   * The author profile stores an absolute `intlayer.org` URL so the JSON-LD
   * `Person.image` stays a resolvable absolute URI. Rendering re-roots it on the
   * current deployment origin, which keeps the request same-origin — and
   * therefore served with the immutable `/assets/**` cache headers — on
   * localhost and on the `intlayer.cn` deployment alike.
   */
  const authorImageUrl = author?.image
    ? toAbsoluteUrl(author.image)
    : undefined;

  return (
    <>
      <header className="z-10 mx-auto mt-5 flex flex-col gap-2 px-4 py-2 text-xs">
        <div className="flex items-center justify-between">
          {author && (
            <span className="flex items-center gap-2">
              {authorLabel}:{' '}
              {author.socialMedias && author.socialMedias.length > 0 ? (
                <PopoverStatic identifier="author-social-medias">
                  {author.github ? (
                    <Link
                      label={authorGithubLabel({ author: author.name }).value}
                      href={`https://github.com/${author.github}`}
                      className="flex items-center gap-2 text-muted-foreground"
                    >
                      <Avatar
                        src={authorImageUrl}
                        alt={authorAvatarAlt({ author: author.name }).value}
                        size="sm"
                        className="scale-70"
                      />
                      {author.name}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">{author.name}</span>
                  )}
                  <PopoverStatic.Detail
                    identifier="author-social-medias"
                    xAlign="start"
                    yAlign="below"
                    className="flex w-auto min-w-0 flex-row gap-2 p-2 delay-200 group-hover/popover:delay-100"
                  >
                    {author.socialMedias.map((url) => {
                      const icon = getSocialIcon(
                        url,
                        'h-auto max-h-full max-w-full'
                      );
                      if (!icon) return null;
                      return (
                        <Link
                          key={url}
                          href={url}
                          label={`Go to ${url}`}
                          className="max-h-5 max-w-5 shrink-0 transition-colors hover:text-primary"
                        >
                          {icon}
                        </Link>
                      );
                    })}
                  </PopoverStatic.Detail>
                </PopoverStatic>
              ) : author.github ? (
                <Link
                  label={authorGithubLabel({ author: author.name }).value}
                  href={`https://github.com/${author.github}`}
                  className="flex items-center gap-2 text-muted-foreground"
                >
                  <Avatar
                    src={authorImageUrl}
                    alt={authorAvatarAlt({ author: author.name }).value}
                    size="sm"
                    className="scale-70"
                  />
                  {author.name}
                </Link>
              ) : (
                <span className="text-muted-foreground">{author.name}</span>
              )}
            </span>
          )}
          <div className="flex justify-end">
            {applicationTemplate && (
              <ApplicationTemplateMessage
                applicationTemplateUrl={applicationTemplate.replace(
                  'github.com',
                  'github.dev'
                )}
                xAlign="end"
              />
            )}

            {applicationShowcase && (
              <ApplicationShowcaseMessage
                applicationShowcaseUrl={applicationShowcase}
                xAlign="end"
              />
            )}

            {youtubeVideo && (
              <YoutubeVideoMessage
                youtubeVideoUrl={youtubeVideo}
                xAlign="end"
              />
            )}

            <SummarizeAI url={url} xAlign="end" />

            <MCPMessage xAlign="end" />

            <History
              pageUrl={relativeUrl}
              updatedAt={updatedAt as string}
              baseUpdatedAt={baseUpdatedAt as string}
              history={history}
              xAlign="end"
            />

            <TranslatedContentMessage pageUrl={relativeUrl} xAlign="end" />

            <ContributionMessage
              githubUrl={githubUrl.replace('/en/', `/${locale}/`)}
              xAlign="end"
            />
          </div>
        </div>
        <div className="flex w-full flex-row justify-between gap-4 py-2">
          {createdAt && (
            <span className="block">
              {creationLabel}:
              <span className="ms-2 text-muted-foreground">{createdAt}</span>
            </span>
          )}
          {updatedAt && (
            <span className="block">
              {lastUpdateLabel}:
              <span className="ms-2 text-muted-foreground">{updatedAt}</span>
            </span>
          )}
        </div>
      </header>
      <Container
        roundedSize="4xl"
        className="sticky top-4 z-10 mx-auto mt-5 flex max-w-3xl flex-col gap-2 border px-4 py-2 md:top-10"
      >
        <div className="flex w-full min-w-0 flex-row items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 flex-row items-center justify-start">
            <ScrollWellAndTitle />
          </div>
          <div className="flex shrink-0 flex-row items-center justify-end gap-4">
            <CopyMarkdownMessage
              markdownUrl={`${getLocalizedUrl(relativeUrl, locale)}.md`}
            />
          </div>
        </div>
      </Container>
    </>
  );
};
