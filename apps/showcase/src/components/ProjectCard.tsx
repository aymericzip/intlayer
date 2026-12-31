import {
  Button,
  EXPANDING_BUTTON_CLASS_NAME,
  ExpandingContent,
} from '@intlayer/design-system/button';
import {
  Container,
  type ContainerProps,
} from '@intlayer/design-system/container';
import { useTrackedClick } from '@intlayer/design-system/hooks';
import {
  ExternalLink,
  ThumbsDown,
  ThumbsUp,
} from '@intlayer/design-system/icons';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useShowcaseLike } from '#/hooks/useShowcaseLike';
import { getFaviconUrl } from '#/utils/getFaviconUrl';
import type { ShowcaseProject } from '#/utils/projectActions/types';

type ProjectCardProps = {
  project: ShowcaseProject;
  /** Heading level of the title, below the one of the list. */
  titleAs?: 'h2' | 'h3';
} & ContainerProps;

export const ProjectCard = ({
  project,
  titleAs: Title = 'h2',
  ...props
}: ProjectCardProps) => {
  const content = useIntlayer('showcase-index');
  const { visitWebsite } = useIntlayer('project-sidebar');
  const {
    score,
    isUpvoted,
    isDownVoted,
    isPending: isDisabled,
    handleUpvote,
    handleDownvote,
  } = useShowcaseLike(project);

  const handleWebsiteClick = useTrackedClick<HTMLAnchorElement>(
    'showcase_website_click'
  );

  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [isFaviconLoaded, setIsFaviconLoaded] = useState(false);

  const faviconUrl = getFaviconUrl(project.websiteUrl);

  return (
    <Container
      border
      borderColor="neutral"
      className="group relative h-full overflow-hidden bg-background"
      roundedSize="3xl"
      {...props}
    >
      <Link
        to="/{-$locale}/project/$projectId"
        params={{
          projectId: project.id,
        }}
        preload="intent"
        className="flex flex-1 flex-col"
      >
        <div className="aspect-video relative overflow-hidden border-b border-text/10 bg-card">
          {/* Main Image Skeleton */}
          {!isImageLoaded && (
            <div className="absolute inset-0 animate-pulse bg-text/8 motion-reduce:animate-none" />
          )}
          <img
            alt=""
            width={1280}
            height={720}
            className={`size-full object-cover transition-[opacity,scale] duration-500 ease-out group-hover:scale-102 motion-reduce:transition-none ${
              isImageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            src={project.imageUrl}
            onLoad={() => setIsImageLoaded(true)}
          />

          {faviconUrl && (
            <Container
              roundedSize="xl"
              border
              borderColor="neutral"
              className="absolute inset-s-4 bottom-4 size-8 shrink-0 overflow-hidden bg-background p-1.5"
            >
              {/* Favicon Skeleton */}
              {!isFaviconLoaded && (
                <div className="absolute inset-0 animate-pulse bg-text/8 motion-reduce:animate-none" />
              )}
              <img
                alt=""
                className={`size-full object-contain transition-opacity duration-300 ${
                  isFaviconLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                src={faviconUrl}
                onLoad={() => setIsFaviconLoaded(true)}
              />
            </Container>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-6 pb-4">
          <Title className="text-xl leading-tight font-medium text-text">
            {project.title}
          </Title>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {project.description}
          </p>
        </div>
      </Link>

      <div className="absolute inset-e-4 top-4 flex gap-2">
        <a
          href={project.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWebsiteClick}
          className={cn(
            'flex items-center justify-center rounded-full bg-background/90 text-text transition-colors hover:bg-background',
            EXPANDING_BUTTON_CLASS_NAME
          )}
          aria-label={`${visitWebsite.value} ${project.title}`}
        >
          <ExpandingContent Icon={ExternalLink}>
            {visitWebsite}
          </ExpandingContent>
        </a>
      </div>

      <div className="mt-auto px-6 pb-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap gap-1.5">
            {(project.tags ?? []).map((tag: string) => (
              <Tag key={tag} size="xs" color="neutral">
                {tag}
              </Tag>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="hoverable"
              label={content.showcase.upvote.label.value}
              color="text"
              size="icon-sm"
              Icon={ThumbsUp}
              onClick={handleUpvote}
              disabled={isDisabled}
              isActive={isUpvoted}
            />
            <span className="min-w-6 text-center text-sm font-medium text-text tabular-nums">
              {score}
            </span>
            <Button
              type="button"
              variant="hoverable"
              label={content.showcase.downvote.label.value}
              color="text"
              size="icon-sm"
              Icon={ThumbsDown}
              onClick={handleDownvote}
              isActive={isDownVoted}
              disabled={isDisabled}
            />
          </div>
        </div>
      </div>
    </Container>
  );
};
