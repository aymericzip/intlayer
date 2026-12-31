import { Container } from '@intlayer/design-system/container';
import { ChevronRight, Terminal } from '@intlayer/design-system/icons';
import type { TechLogoName } from '@intlayer/design-system/tech-logo';
import { cn } from '@intlayer/design-system/utils';
import { useSuspenseQuery } from '@tanstack/react-query';
import {
  Children,
  type FC,
  isValidElement,
  type PropsWithChildren,
  type ReactNode,
  Suspense,
  useMemo,
} from 'react';
import { useLocale } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import { getNodeText } from '~/utils/getNodeText';
import { isolateTechnicalTokens } from '~/utils/isolateTechnicalTokens';
import { LinkPreviewCard } from '../LinkPreviewCard/LinkPreviewCard';
import { SpriteTechLogo } from './SpriteTechLogo';
import {
  getLinkableDocs,
  resolveTechLinkTarget,
  type TechLinkTarget,
} from './techLinkTargets';
import { useTechLinkTargets } from './TechLinkTargetsContext';
import { normalizeSingleTechLogo, normalizeTechLogos } from './techLogos';

export type TechLinkProps = {
  /**
   * The tech logo identifier (e.g. 'nextjs', 'react', 'vite', 'astro', etc.)
   * Can also be an array of tech logos (e.g. ['astro', 'react'])
   * or a comma/plus-separated string (e.g. 'astro + react')
   */
  tech?: TechLogoName | string | (TechLogoName | string)[];
  logo?: TechLogoName | string | (TechLogoName | string)[];
  framework?: TechLogoName | string | (TechLogoName | string)[];
  frameworks?: (TechLogoName | string)[];

  /** Link target (URL, relative path, or GitHub doc URL) */
  href?: string;
  to?: string;

  /** Key or path to doc (e.g. './docs/en/intlayer_with_nextjs_16.md' or 'intlayer_with_nextjs_16') */
  doc?: string;

  /** Title of the technology / guide */
  title?: ReactNode;

  /** Description text */
  description?: ReactNode;

  /** Custom children (can replace or augment description) */
  children?: ReactNode;

  /** Custom icon override (if provided, rendered instead of TechLogo) */
  icon?: ReactNode;

  /** Additional CSS classes */
  className?: string;
};

type TechLinkContentProps = TechLinkProps & {
  /** Page the card links to, undefined when unknown or still loading. */
  target?: TechLinkTarget;
};

/** Link target of a card, as written in the article. */
const getRawTarget = ({
  to,
  href,
  doc,
}: Pick<TechLinkProps, 'to' | 'href' | 'doc'>): string =>
  to ?? href ?? doc ?? '';

/** Reads the locale's TechLink dictionaries, suspending until loaded. */
const TechLinkResolved: FC<TechLinkProps> = (props) => {
  const { locale } = useLocale();
  // Shared by every TechLink of the page, loaded once per locale
  const { data: linkableDocs } = useSuspenseQuery({
    queryKey: ['tech-link-sources', locale],
    queryFn: () => getLinkableDocs(locale),
    staleTime: Number.POSITIVE_INFINITY,
  });

  const target = useMemo(
    () => resolveTechLinkTarget(linkableDocs, getRawTarget(props)),
    [linkableDocs, props.to, props.href, props.doc]
  );

  return <TechLinkContent {...props} target={target} />;
};

/**
 * Card linking to a doc or blog page, completed from that page's metadata.
 *
 * Reads the targets the article resolved on the server when it provides them.
 * Otherwise renders from the props alone until the metadata is downloaded.
 */
export const TechLink: FC<TechLinkProps> = (props) => {
  const articleTargets = useTechLinkTargets();

  if (articleTargets) {
    return (
      <TechLinkContent
        {...props}
        target={articleTargets[getRawTarget(props)]}
      />
    );
  }

  return (
    <Suspense fallback={<TechLinkContent {...props} />}>
      <TechLinkResolved {...props} />
    </Suspense>
  );
};

const TechLinkContent: FC<TechLinkContentProps> = ({
  tech,
  logo,
  framework,
  frameworks: frameworksProp,
  href,
  to,
  doc,
  title,
  description,
  children,
  icon,
  className,
  target,
}) => {
  const { locale } = useLocale();
  const isolateText = (node: ReactNode): ReactNode =>
    typeof node === 'string' ? isolateTechnicalTokens(node, locale) : node;

  const rawTarget = getRawTarget({ to, href, doc });
  const slugs = target?.relativeUrl?.split('/').filter(Boolean) ?? [];

  const displayTitle = useMemo(() => {
    if (title) return title;
    if (children && !description) return children;
    if (target?.title) return target.title;
    return (
      rawTarget
        .split('/')
        .pop()
        ?.replace(/\.(md|mdx)$/, '') || 'Guide'
    );
  }, [title, children, description, target, rawTarget]);

  const displayDescription = useMemo(() => {
    if (description) return description;
    if (children && title && children !== title) return children;
    return target?.description;
  }, [description, children, target, title]);

  const resolvedLogos = useMemo<TechLogoName[]>(() => {
    const explicit = tech ?? logo ?? framework ?? frameworksProp;
    if (explicit) {
      return normalizeTechLogos(explicit);
    }
    if (rawTarget) {
      const targetIdentifier = rawTarget
        .split('?')[0]
        .split('#')[0]
        .split('/')
        .filter(Boolean)
        .pop()
        ?.replace(/\.(md|mdx)$/, '');

      if (targetIdentifier) {
        const detectedFromId = normalizeSingleTechLogo(targetIdentifier);
        if (detectedFromId) return [detectedFromId];
      }

      const detected = normalizeSingleTechLogo(rawTarget);
      if (detected) return [detected];
    }
    for (const slug of slugs.toReversed()) {
      const detectedSlug = normalizeSingleTechLogo(slug);
      if (detectedSlug) return [detectedSlug];
    }
    if (typeof displayTitle === 'string' && displayTitle) {
      const detected = normalizeSingleTechLogo(displayTitle);
      if (detected) return [detected];
    }
    return [];
  }, [tech, logo, framework, frameworksProp, target, rawTarget, displayTitle]);

  const resolvedHref = to ?? target?.relativeUrl ?? href;

  const isCli =
    rawTarget.includes('/cli') ||
    rawTarget.includes('cli/') ||
    slugs.includes('cli');

  const hasIcon = Boolean(icon || resolvedLogos.length > 0 || isCli);

  const content = (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      background="hoverable"
      transparency="md"
      padding="md"
      className={cn(
        'group/tech-link hover:border-neutral-focus flex h-full w-full min-w-60 rtl-mirror-icons flex-row items-center gap-4 transition-all duration-200 hover:shadow-xs max-sm:min-w-full',
        className
      )}
    >
      {hasIcon && (
        <div className="flex size-10 shrink-0 items-center justify-center p-2 md:size-12">
          {icon ? (
            icon
          ) : resolvedLogos.length === 1 ? (
            <SpriteTechLogo
              name={resolvedLogos[0]}
              className="size-6 shrink-0 md:size-7"
            />
          ) : resolvedLogos.length > 1 ? (
            <div className="flex shrink-0 items-center -space-x-2">
              {resolvedLogos.slice(0, 2).map((logoName, idx) => (
                <SpriteTechLogo
                  key={logoName}
                  name={logoName}
                  className={cn(
                    'size-5 shrink-0 md:size-6',
                    idx === 0 ? 'z-10' : 'z-0'
                  )}
                />
              ))}
            </div>
          ) : isCli ? (
            <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-neutral-500/10 text-neutral-600 md:size-7 dark:text-neutral-400">
              <Terminal className="size-3.5 shrink-0 md:size-4" />
            </div>
          ) : null}
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="line-clamp-2 text-sm leading-snug font-semibold text-foreground transition-colors group-hover/tech-link:text-primary md:text-base">
          {isolateText(displayTitle)}
        </span>
        {displayDescription && (
          <span className="line-clamp-2 text-xs leading-relaxed text-text/70 md:text-sm">
            {isolateText(displayDescription)}
          </span>
        )}
      </div>

      <ChevronRight className="ms-auto size-4 shrink-0 text-text/40 transition-all group-hover/tech-link:translate-x-0.5 group-hover/tech-link:text-primary rtl:group-hover/tech-link:-translate-x-0.5" />
    </Container>
  );

  if (resolvedHref) {
    return (
      <Link
        to={resolvedHref}
        variant="invisible-link"
        underlined={false}
        className="group not-prose block min-w-60 flex-1 p-0 no-underline max-sm:min-w-full"
        // Replaces the content for assistive technologies: keeps all of it
        label={
          [displayTitle, displayDescription]
            .map((node) => getNodeText(node).trim())
            .filter(Boolean)
            .join('. ') ||
          rawTarget ||
          'Guide'
        }
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="not-prose min-w-60 flex-1 max-sm:min-w-full">{content}</div>
  );
};

export type TechGridProps = PropsWithChildren<{
  className?: string;
  items?: TechLinkProps[];
}>;

export const TechGrid: FC<TechGridProps> = ({ children, className, items }) => {
  const renderedChildren = useMemo(() => {
    if (!children) return null;

    const extractLinks = (nodes: ReactNode): ReactNode[] => {
      const result: ReactNode[] = [];
      Children.forEach(nodes, (child) => {
        if (!isValidElement(child)) return;

        // If it's a list (<ul> or <ol>) or list item (<li>), unwrap recursively
        const typeStr =
          typeof child.type === 'string'
            ? child.type
            : (child.props as any)?.originalType;

        if (typeStr === 'ul' || typeStr === 'ol' || typeStr === 'li') {
          result.push(...extractLinks((child.props as any).children));
          return;
        }

        // If it's an <a> or <Link> or has href/to
        const { children: linkChildren, ...restProps } = (child.props ??
          {}) as any;
        const href = restProps.href ?? restProps.to;
        // Already a card, e.g. an external link rendered as a preview
        if (child.type === TechLink || child.type === LinkPreviewCard) {
          result.push(child);
          return;
        }

        if (href) {
          result.push(
            <TechLink
              key={href}
              href={href}
              title={restProps.title ?? linkChildren}
              {...restProps}
            />
          );
          return;
        }

        result.push(child);
      });
      return result;
    };

    return extractLinks(children);
  }, [children]);

  return (
    <div
      className={cn('not-prose my-4 flex flex-wrap gap-x-3 gap-y-2', className)}
    >
      {items
        ? items.map((item, idx) => (
            <TechLink
              key={
                item.to ??
                item.href ??
                item.doc ??
                (typeof item.title === 'string' ? item.title : idx)
              }
              {...item}
            />
          ))
        : renderedChildren}
    </div>
  );
};
