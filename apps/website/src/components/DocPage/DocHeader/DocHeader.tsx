import { Avatar } from '@intlayer/design-system/avatar';
import { Calendar as CalendarDays, Clock } from '@intlayer/design-system/icons';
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
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { ApplicationShowcaseMessage } from '../ApplicationShowcaseMessage';
import { ApplicationTemplateMessage } from '../ApplicationTemplateMessage';
import { ContributionMessage } from '../ContributionMessage';
import { CopyMarkdownMessage } from '../CopyMarkdownMessage';
import { CALENDAR_DAY_TIME_ZONE, History } from '../History';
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

/** Byline format for the `YYYY-MM-DD` creation and update days. */
const BYLINE_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: CALENDAR_DAY_TIME_ZONE,
};

export type DocHeaderProps = Omit<DocMetadata, 'author'> & {
  author?: AuthorProfile;
  baseUpdatedAt?: string;
  history?: {
    version: string;
    date: string;
    changes: string;
  }[];
};

/** Article byline and title, followed by the sticky reading controls. */
export const DocHeader: FC<DocHeaderProps & { children: ReactNode }> = ({
  children,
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
  const formatDate = useDate();
  const {
    authorLabel,
    creationLabel,
    lastUpdateLabel,
    authorAvatarAlt,
    authorGithubLabel,
  } = useIntlayer('doc-header');

  // Author profiles use absolute URLs for structured data. The photo is a local asset.
  const authorImageUrl = author?.image?.replace(/^https?:\/\/[^/]+/, '');

  const authorIdentity = author && (
    <>
      <Avatar
        src={authorImageUrl}
        fullname={author.name}
        alt={authorAvatarAlt({ author: author.name }).value}
        size="sm"
        className="shrink-0 overflow-hidden"
      />
      <span>{author.name}</span>
    </>
  );

  const authorByline = author?.github ? (
    <Link
      label={authorGithubLabel({ author: author.name }).value}
      href={`https://github.com/${author.github}`}
      isExternalLink
      variant="invisible-link"
      className="inline-flex items-center gap-2 font-medium hover:underline"
    >
      {authorIdentity}
    </Link>
  ) : (
    <span className="inline-flex items-center gap-2 font-medium">
      {authorIdentity}
    </span>
  );

  return (
    <>
      <header className="@container relative z-20 flex flex-col gap-5 pt-5 sm:gap-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs leading-5 text-foreground/80 @sm:text-sm">
          {author && (
            <div className="@2xl:border-e @2xl:border-foreground/15 @2xl:pe-4">
              <span className="sr-only">{authorLabel}: </span>
              {author.socialMedias?.length ? (
                <PopoverStatic identifier="author-social-medias">
                  {authorByline}
                  <PopoverStatic.Detail
                    identifier="author-social-medias"
                    xAlign="start"
                    yAlign="below"
                    className="flex w-auto min-w-0 flex-row gap-2 p-2"
                  >
                    {author.socialMedias.map((url) => {
                      const icon = getSocialIcon(url, 'size-3.5');
                      return (
                        icon && (
                          <Link
                            key={url}
                            href={url}
                            label={url}
                            className="flex shrink-0 items-center text-muted-foreground hover:text-foreground"
                          >
                            {icon}
                          </Link>
                        )
                      );
                    })}
                  </PopoverStatic.Detail>
                </PopoverStatic>
              ) : (
                authorByline
              )}
            </div>
          )}
          {(createdAt || updatedAt) && (
            <div className="order-last flex w-full flex-wrap items-center gap-x-6 gap-y-2 @2xl:order-0 @2xl:w-auto">
              {createdAt && (
                <span className="inline-flex items-center gap-2">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  {creationLabel}
                  <time dateTime={createdAt} className="tabular-nums">
                    {formatDate(createdAt, BYLINE_DATE_FORMAT)}
                  </time>
                </span>
              )}
              {updatedAt && (
                // The divider is hidden where the date can wrap onto its own line.
                <div className="relative before:absolute before:inset-y-0 before:-inset-s-3 before:hidden before:w-px before:bg-foreground/20 @lg:before:block">
                  <History
                    pageUrl={relativeUrl}
                    updatedAt={updatedAt}
                    baseUpdatedAt={baseUpdatedAt}
                    history={history}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Clock aria-hidden="true" className="size-4 shrink-0" />
                      {lastUpdateLabel}
                      <time dateTime={updatedAt} className="tabular-nums">
                        {formatDate(updatedAt, BYLINE_DATE_FORMAT)}
                      </time>
                    </span>
                  </History>
                </div>
              )}
            </div>
          )}
          <div className="ms-auto flex flex-wrap items-center justify-end text-muted-foreground">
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

            <TranslatedContentMessage pageUrl={relativeUrl} xAlign="end" />

            <ContributionMessage
              githubUrl={githubUrl.replace('/en/', `/${locale}/`)}
              xAlign="end"
            />
          </div>
        </div>
        {children}
      </header>
      <div className="sticky top-18 z-10 -mx-1.5 mt-6 flex min-h-11 items-center justify-between gap-4 rounded-xl border border-foreground/20 bg-card/95 ps-4 pe-2 text-muted-foreground backdrop-blur-sm md:top-6">
        <ScrollWellAndTitle />
        <CopyMarkdownMessage
          key={relativeUrl + locale}
          markdownUrl={`${getLocalizedUrl(relativeUrl, locale)}.md`}
        />
      </div>
    </>
  );
};
