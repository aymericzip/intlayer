import { H2, H3 } from '@intlayer/design-system/headers';
import {
  baseMarkdownComponents,
  getYoutubeVideoId,
  MarkDownIframe,
  MarkdownRenderer,
  type ParsedMarkdown,
} from '@intlayer/design-system/mark-down-render';
import { Website_Origin } from '@intlayer/design-system/routes';
import { Step, Steps } from '@intlayer/design-system/steps';
import { cn } from '@intlayer/design-system/utils';
import {
  Children,
  type ComponentProps,
  createContext,
  type FC,
  isValidElement,
  lazy,
  Suspense,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useLocale } from 'react-intlayer';
import type { FrameworkKey } from '~/components/I18nBenchmark';
import {
  type BenchmarkComparison,
  filterComparison,
} from '~/components/I18nBenchmark/benchmarkComparison';
import { BenchmarkComparisonTables } from '~/components/I18nBenchmark/BenchmarkComparisonTables';
import { Link } from '~/components/Link/Link';
import { TableOfContents } from '~/components/TableOfContents';
import { getNodeText } from '~/utils/getNodeText';
import {
  getDarkDocImageRepositorySource,
  getDarkDocImageSource,
  getDocImageProps,
} from '~/utils/localDocAsset';
import { splitCommaList } from '~/utils/monthlySeries';
import { Accordion, AccordionGroup } from './AccordionGroup';
import { ClickToOpenIframe } from './ClickToOpenIframe';
import type { DatabaseViewProps } from './DatabaseView';
import { DocHeader, type DocHeaderProps } from './DocHeader/DocHeader';
import { FAQ, Question } from './FAQ';
import { LinkPreviewCard } from './LinkPreviewCard';
import {
  GithubCommitsComparison,
  GithubStarsComparison,
  NpmDownloadsComparison,
} from './RepositoryComparison';
import { SectionScroller } from './SectionScroller';
import { Sponsor } from './Sponsor';
import type { StudioViewProps } from './StudioView';
import { TechGrid, TechLink } from './TechLink';
import { ZoomableImage } from './ZoomableImage';

export const preloadI18nBenchmark = () => import('~/components/I18nBenchmark');

const I18nBenchmark = lazy(() =>
  preloadI18nBenchmark().then((mod) => ({
    default: mod.I18nBenchmark,
  }))
);

/** Loaded only by the articles holding a `<StudioView>` tag. */
const StudioView = lazy(() =>
  import('./StudioView').then((mod) => ({ default: mod.StudioView }))
);

/** Loaded only by the articles holding a `<DatabaseView>` tag. */
const DatabaseView = lazy(() =>
  import('./DatabaseView').then((mod) => ({ default: mod.DatabaseView }))
);

/**
 * The origin the docs are written for, wherever it appears in an embed `src`
 * (`https://intlayer.org/…` as well as `origin=https://intlayer.org`).
 */
const AUTHORED_WEBSITE_ORIGIN_PATTERN =
  /https?:\/\/(localhost(:\d+)?|127\.0\.0\.1(:\d+)?|(www\.)?intlayer\.org)(?=[/?#&]|$)/g;

/**
 * Points an embed authored for intlayer.org at the origin this deployment
 * serves (e.g. intlayer.cn), so the frame stays same-site and mirrors do not
 * embed the main site.
 */
const toDeploymentOrigin = (src: string | undefined): string | undefined =>
  src?.replace(AUTHORED_WEBSITE_ORIGIN_PATTERN, Website_Origin);

/** Figures behind the `<I18nBenchmark>` tags of the article. */
const BenchmarkComparisonContext = createContext<BenchmarkComparison | null>(
  null
);

type DocumentationRenderProps = {
  /** Article metadata shown above the first top-level Markdown title. */
  header?: DocHeaderProps;
  children: string | ParsedMarkdown;
  /** Drops `<script>`, `<style>`, `<iframe>`…, for a third-party document. */
  tagfilter?: boolean;
  /**
   * Stylesheet resolving the classes of code blocks highlighted ahead of time,
   * as returned by the highlighting pass that produced the parsed markdown.
   */
  codeStyleSheet?: string;
  /** Written in the page next to each `<I18nBenchmark>`, for crawlers. */
  benchmarkComparison?: BenchmarkComparison | null;
  tocLevels?: number[];
  tocMaxDepth?: number;
};

const isDocOrBlogLink = (url: string | undefined): boolean => {
  if (!url || typeof url !== 'string') return false;
  return (
    url.includes('github.com/aymericzip/intlayer/blob/main/docs') ||
    url.startsWith('/doc') ||
    url.startsWith('/blog') ||
    url.startsWith('./') ||
    url.startsWith('../') ||
    /\.mdx?($|[?#])/i.test(url) ||
    /^\/([a-z]{2}(-[A-Z]{2})?)\/(doc|blog)/.test(url) ||
    /https?:\/\/(localhost(:\d+)?|127\.0\.0\.1(:\d+)?|(www\.)?intlayer\.org)(\/([a-z]{2}(-[A-Z]{2})?))?\/(doc|blog)/.test(
      url
    )
  );
};

const isConnectorText = (text: string): boolean => {
  const trimmed = text.trim();
  if (!trimmed) return true;
  return /^(and(\s+(the|a|in(\s+a)?|its))?|or|as\s+well\s+as|with|plus|et(\s+(le|la|les|l'|un|une|dans(\s+un)?))?|ainsi\s+que|ou|avec|y(\s+(el|la|los|las))?|e|und(\s+(das|die|der|ein))?|oder|[,;&+/•|.-]|\s+)+$/i.test(
    trimmed
  );
};

/** Absolute http(s) URL that is not one of our doc or blog pages. */
const isExternalPageLink = (url: string | undefined): url is string =>
  typeof url === 'string' && /^https?:\/\//i.test(url) && !isDocOrBlogLink(url);

type DocLinkItem = {
  href: string;
  title: ReactNode;
  /** Rendered as an Open Graph preview card rather than a doc card. */
  isExternal?: boolean;
};

/** Card of a standalone link: doc card, or preview card for external pages. */
const renderDocLinkItem = (item: DocLinkItem, index: number): ReactNode =>
  item.isExternal ? (
    <LinkPreviewCard
      key={item.href || index}
      href={item.href}
      title={item.title}
    />
  ) : (
    <TechLink key={item.href || index} href={item.href} title={item.title} />
  );

const extractDocLinksFromNode = (node: ReactNode): DocLinkItem[] | null => {
  if (!isValidElement(node)) return null;

  const links: DocLinkItem[] = [];
  let hasSubstantiveText = false;

  const traverse = (current: ReactNode): void => {
    if (current == null || typeof current === 'boolean') return;

    if (typeof current === 'string' || typeof current === 'number') {
      const str = String(current).trim();
      if (str.length > 0 && !isConnectorText(str)) {
        hasSubstantiveText = true;
      }
      return;
    }

    if (isValidElement(current)) {
      const props = current.props as any;
      if (props?.href) {
        if (isDocOrBlogLink(props.href)) {
          const cleanHref =
            typeof props.href === 'string'
              ? props.href.replace(AUTHORED_WEBSITE_ORIGIN_PATTERN, '')
              : props.href;
          links.push({
            href: cleanHref,
            title: props.children,
          });
        } else if (
          isExternalPageLink(props.href) &&
          // Image-only links (badges) keep their inline rendering
          getNodeText(props.children).trim()
        ) {
          links.push({
            href: props.href,
            title: props.children,
            isExternal: true,
          });
        } else {
          hasSubstantiveText = true;
        }
        return;
      }

      Children.forEach(props?.children, traverse);
    }
  };

  traverse(node);

  if (hasSubstantiveText || links.length === 0) {
    return null;
  }

  return links;
};

const extractLinksFromParagraph = (
  children: ReactNode
): DocLinkItem[] | null => {
  const items: DocLinkItem[] = [];
  let onlyDocLinks = true;

  Children.forEach(children, (child) => {
    if (typeof child === 'string') {
      if (child.trim().length > 0 && !isConnectorText(child)) {
        onlyDocLinks = false;
      }
      return;
    }
    if (isValidElement(child)) {
      const links = extractDocLinksFromNode(child);
      if (links && links.length > 0) {
        items.push(...links);
      } else {
        onlyDocLinks = false;
      }
    }
  });

  return onlyDocLinks && items.length > 1 ? items : null;
};

/** Default heading levels listed by a `<Toc />` that sets none. */
const DEFAULT_TOC_LEVELS = [2, 3];

type TocDefaults = { levels: number[]; maxDepth: number };

/**
 * Carries the page's `tocLevels` / `tocMaxDepth` to the `Toc` override, so the
 * override stays a module-level component instead of a closure over props.
 */
const TocDefaultsContext = createContext<TocDefaults>({
  levels: DEFAULT_TOC_LEVELS,
  maxDepth: 3,
});

/*
 * Markdown overrides are used as element types: one created during render is a
 * new component on every render, which remounts its whole subtree. They all
 * live at module level for that reason.
 */

const ScriptRenderer = () => null;

const DocLinkRenderer = ({ color, ...props }: ComponentProps<'a'>) => {
  const { locale } = useLocale();
  const rawHref = props.href ?? '';
  const to =
    typeof rawHref === 'string'
      ? rawHref.replace(AUTHORED_WEBSITE_ORIGIN_PATTERN, '')
      : rawHref;

  const label =
    typeof props.children === 'string'
      ? props.children
      : (props['aria-label'] ?? '');

  return (
    <InsideLinkContext value={true}>
      <Link
        label={label}
        underlined={true}
        locale={locale}
        {...props}
        to={to}
      />
    </InsideLinkContext>
  );
};

const ParagraphRenderer = (props: ComponentProps<'p'>) => {
  const docLinks = extractLinksFromParagraph(props.children);
  if (docLinks) {
    return <TechGrid>{docLinks.map(renderDocLinkItem)}</TechGrid>;
  }
  return <p {...props} />;
};

const ListRenderer = (props: ComponentProps<'ul'>) => {
  const items: DocLinkItem[] = [];
  let allDocLinks = true;

  Children.forEach(props.children, (li) => {
    if (!isValidElement(li)) {
      if (typeof li === 'string' && li.trim().length > 0) {
        allDocLinks = false;
      }
      return;
    }
    const links = extractDocLinksFromNode(li);
    if (links && links.length > 0) {
      items.push(...links);
    } else {
      allDocLinks = false;
    }
  });

  if (allDocLinks && items.length > 0) {
    return <TechGrid>{items.map(renderDocLinkItem)}</TechGrid>;
  }

  return (
    <ul
      {...props}
      className="flex list-disc flex-col gap-4 ps-5 marker:text-neutral/80"
    />
  );
};

const TocRenderer = (props: ComponentProps<typeof TableOfContents>) => {
  const { levels, maxDepth } = useContext(TocDefaultsContext);

  return (
    <TableOfContents
      {...props}
      levels={props.levels ?? levels}
      maxDepth={props.maxDepth ?? maxDepth}
    />
  );
};

const I18nBenchmarkRenderer = ({
  framework,
  packages,
}: {
  framework?: FrameworkKey;
  /** Comma separated library ids, e.g. `next-intl,next-intlayer`. */
  packages?: string;
}) => {
  const comparison = useContext(BenchmarkComparisonContext);
  const packageNames = packages
    ?.split(',')
    .map((packageName) => packageName.trim());

  return (
    <>
      <I18nBenchmark initialFramework={framework} packages={packageNames} />
      <BenchmarkComparisonTables
        comparison={
          comparison && filterComparison(comparison, framework, packageNames)
        }
      />
    </>
  );
};

const GithubCommitsRenderer = (props: {
  /** Comma separated `owner/name`, e.g. `amannn/next-intl`. */
  repositories?: string;
}) => (
  <GithubCommitsComparison repositories={splitCommaList(props.repositories)} />
);

const GithubStarsRenderer = (props: {
  /** Comma separated `owner/name`, e.g. `amannn/next-intl`. */
  repositories?: string;
}) => (
  <GithubStarsComparison repositories={splitCommaList(props.repositories)} />
);

const NpmDownloadsRenderer = (props: {
  /** Comma separated package names, e.g. `next-intl,next-intlayer`. */
  packages?: string;
}) => <NpmDownloadsComparison packageNames={splitCommaList(props.packages)} />;

/** Vite emits content-hashed URLs for documentation images and video posters. */
const docImages = import.meta.glob<string>(
  ['./**/*.{svg,webp}', '!./dark/**'],
  {
    base: '../../../../../docs/assets',
    eager: true,
    query: '?url&no-inline',
    import: 'default',
  }
);

/** Dark variants, at the same path as the light image. */
const darkDocImages = import.meta.glob<string>(
  './dark/**/*.{jpg,png,svg,webp}',
  {
    base: '../../../../../docs/assets',
    eager: true,
    query: '?url&no-inline',
    import: 'default',
  }
);

const IframeRenderer = ({ src, ...props }: ComponentProps<'iframe'>) => {
  const videoId = getYoutubeVideoId(src);
  return (
    <MarkDownIframe
      {...props}
      src={toDeploymentOrigin(src)}
      youtubePoster={
        videoId ? docImages[`./youtube/${videoId}.webp`] : undefined
      }
    />
  );
};

const BaseImageRenderer = baseMarkdownComponents.img;

/** Whether an image stands in a link, whose click it must not take. */
const InsideLinkContext = createContext(false);

/** Below this authored width or height, an image is an icon or a badge. */
const MINIMUM_ZOOMABLE_SIZE = 200;

type BundledImageProps = ComponentProps<'img'> & {
  /** Repository URL of the same image. */
  fallbackSource: string | undefined;
};

/**
 * Bundled image, replaced by its repository URL when it fails to load: a tab
 * opened before a deploy still asks for hashed files which no longer exist.
 */
const BundledImage = ({
  src,
  srcSet,
  sizes,
  fallbackSource,
  ...props
}: BundledImageProps) => {
  const [failedSource, setFailedSource] = useState<string>();

  if (src && failedSource === src) {
    return <BaseImageRenderer {...props} src={fallbackSource} />;
  }

  return (
    <BaseImageRenderer
      {...props}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      onError={() => setFailedSource(src)}
    />
  );
};

/** Lazy images hidden by CSS are not downloaded: only one variant loads. */
const ThemedImage = ({ src, className, ...props }: ComponentProps<'img'>) => {
  const imageProps = getDocImageProps(src, docImages);
  const darkSource = getDarkDocImageSource(src, darkDocImages);

  if (!darkSource) {
    return (
      <BundledImage
        {...props}
        className={className}
        {...imageProps}
        fallbackSource={src}
      />
    );
  }

  return (
    <>
      <BundledImage
        {...props}
        className={cn(className, 'dark:hidden')}
        {...imageProps}
        fallbackSource={src}
      />
      <BundledImage
        {...props}
        className={cn(className, 'hidden dark:block')}
        src={darkSource}
        fallbackSource={getDarkDocImageRepositorySource(src)}
      />
    </>
  );
};

const ImageRenderer = (props: ComponentProps<'img'>) => {
  const isInsideLink = useContext(InsideLinkContext);
  const { src, alt, width, height } = props;
  const isSmall = [width, height].some(
    (size) =>
      size !== undefined &&
      Number.parseFloat(String(size)) < MINIMUM_ZOOMABLE_SIZE
  );

  if (isInsideLink || isSmall) return <ThemedImage {...props} />;

  return (
    <ZoomableImage
      alt={alt}
      enlargedImage={
        <ThemedImage
          src={src}
          alt={alt}
          sizes="95vw"
          className="h-auto max-h-[82vh] w-full object-contain"
        />
      }
    >
      <ThemedImage {...props} />
    </ZoomableImage>
  );
};

const ClickToOpenIframeRenderer = ({
  src,
  ...props
}: ComponentProps<'iframe'>) => (
  <ClickToOpenIframe {...props} src={toDeploymentOrigin(src)} />
);

const ArticleTitle = ({
  children,
  className,
  ...props
}: ComponentProps<'h1'>) => (
  <h1
    className={cn(
      'my-4 text-4xl leading-[1.12] font-semibold tracking-tight text-balance text-foreground sm:text-[2.75rem]',
      className
    )}
    {...props}
  >
    {children}
  </h1>
);

const SectionTitle = ({ className, ...props }: ComponentProps<'h2'>) => (
  <H2
    isClickable
    className={cn(
      'mb-0 scroll-mt-16 text-2xl leading-tight font-semibold tracking-tight text-foreground sm:text-[2rem]',
      className
    )}
    {...props}
  />
);

const SubsectionTitle = ({ className, ...props }: ComponentProps<'h3'>) => (
  <H3
    isClickable
    className={cn(
      'mb-0 scroll-mt-16 text-xl leading-snug font-semibold tracking-tight text-foreground sm:text-2xl',
      className
    )}
    {...props}
  />
);

const StudioViewRenderer: FC<StudioViewProps> = (props) => (
  <Suspense
    fallback={
      <div aria-hidden className="my-4 aspect-4/5 w-full md:aspect-880/690" />
    }
  >
    <StudioView {...props} />
  </Suspense>
);

const DatabaseViewRenderer: FC<DatabaseViewProps> = (props) => (
  <Suspense fallback={<div aria-hidden className="my-4 min-h-120 w-full" />}>
    <DatabaseView {...props} />
  </Suspense>
);

const documentationComponents = {
  h1: ArticleTitle,
  h2: SectionTitle,
  h3: SubsectionTitle,
  script: ScriptRenderer,
  a: DocLinkRenderer,
  p: ParagraphRenderer,
  ul: ListRenderer,
  Toc: TocRenderer,
  I18nBenchmark: I18nBenchmarkRenderer,
  GithubCommits: GithubCommitsRenderer,
  GithubStars: GithubStarsRenderer,
  NpmDownloads: NpmDownloadsRenderer,
  Sponsor,
  StudioView: StudioViewRenderer,
  DatabaseView: DatabaseViewRenderer,
  img: ImageRenderer,
  iframe: IframeRenderer,
  ClickToOpenIframe: ClickToOpenIframeRenderer,
  Step,
  Steps,
  Accordion,
  AccordionGroup,
  FAQ,
  Question,
};

const ArticleHeaderContext = createContext<DocHeaderProps | undefined>(
  undefined
);

/**
 * Extra space around top-level headings, added to the block gap. Direct children
 * only: headings nested in `Steps`, tabs or accordions keep their own spacing.
 */
const ARTICLE_HEADING_SPACING =
  '[&>h2]:mt-16 [&>h2]:mb-4 [&>h3]:mt-12 [&>h3]:mb-2 [&>h4]:mt-8 [&>:is(h2,h3,h4):first-child]:mt-0';

/** Place the authored H1 above the reading bar while retaining its inline markup and anchor. */
const DocumentationWrapper: FC<ComponentProps<'div'>> = ({
  children,
  ...props
}) => {
  const header = useContext(ArticleHeaderContext);
  const blocks = header ? Children.toArray(children) : undefined;
  const title = blocks?.find(
    (block) => isValidElement(block) && block.type === ArticleTitle
  );

  return (
    <>
      <SectionScroller />
      {header && (
        <DocHeader {...header}>
          {title ?? <ArticleTitle>{header.title}</ArticleTitle>}
        </DocHeader>
      )}
      <div
        className={cn(
          'flex flex-col gap-5 py-8 text-base leading-7 text-foreground/65',
          ARTICLE_HEADING_SPACING
        )}
        {...props}
      >
        {blocks ? blocks.filter((block) => block !== title) : children}
      </div>
    </>
  );
};

export const DocumentationRender: FC<DocumentationRenderProps> = ({
  header,
  children,
  codeStyleSheet,
  benchmarkComparison = null,
  tocLevels = DEFAULT_TOC_LEVELS,
  tocMaxDepth = 3,
  tagfilter,
}) => {
  const { locale } = useLocale();
  const tocDefaults = useMemo<TocDefaults>(
    () => ({ levels: tocLevels, maxDepth: tocMaxDepth }),
    [tocLevels, tocMaxDepth]
  );

  return (
    <div className="mx-auto w-full max-w-3xl text-foreground">
      {codeStyleSheet && (
        // oxlint-disable-next-line react/no-danger -- generated by Shiki from a fixed pair of themes
        <style dangerouslySetInnerHTML={{ __html: codeStyleSheet }} />
      )}
      <ArticleHeaderContext.Provider value={header}>
        <TocDefaultsContext.Provider value={tocDefaults}>
          <BenchmarkComparisonContext.Provider value={benchmarkComparison}>
            <MarkdownRenderer
              locale={locale}
              components={documentationComponents}
              wrapper={DocumentationWrapper}
              tagfilter={tagfilter}
            >
              {children}
            </MarkdownRenderer>
          </BenchmarkComparisonContext.Provider>
        </TocDefaultsContext.Provider>
      </ArticleHeaderContext.Provider>
    </div>
  );
};
