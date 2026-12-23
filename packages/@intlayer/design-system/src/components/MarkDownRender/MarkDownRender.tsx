import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { cn } from '@utils/cn';
import type { ComponentProps, ComponentPropsWithoutRef, FC } from 'react';
import { memo, useMemo } from 'react';
import {
  type MarkdownRenderer as MarkdownRendererIntlayer,
  type ParsedMarkdown,
  renderMarkdown,
} from 'react-intlayer/markdown';
import { H1, H2, H3, H4, H5, H6 } from '../Headers';
import { Code } from '../IDE/Code';
import { CodeProvider } from '../IDE/CodeContext';
import type { CodeLanguage } from '../IDE/shikiLanguages';
import { Link } from '../Link';
import { Tab } from '../Tab';
import { TabProvider } from '../Tab/TabContext';
import { Hr, SmartTable, Td, Th, Tr } from '../Table';
import { MarkDownIframe } from './MarkDownIframe';

export type { ParsedMarkdown };

// Extracted, stable component renderers
const H1Renderer = (props: ComponentProps<'h1'>) => (
  <H1 isClickable className="mb-8 mb-16 text-foreground" {...props} />
);
const H2Renderer = (props: ComponentProps<'h2'>) => (
  <H2 isClickable className="mt-16 text-foreground" {...props} />
);
const H3Renderer = (props: ComponentProps<'h3'>) => (
  <H3 isClickable className="mt-5 text-foreground" {...props} />
);
const H4Renderer = (props: ComponentProps<'h4'>) => (
  <H4 isClickable className="mt-3 text-foreground" {...props} />
);
const H5Renderer = (props: ComponentProps<'h5'>) => (
  <H5 isClickable className="mt-3 text-foreground" {...props} />
);
const H6Renderer = (props: ComponentProps<'h6'>) => (
  <H6 isClickable className="mt-3 text-foreground" {...props} />
);
const StrongRenderer = (props: ComponentProps<'strong'>) => (
  <strong className="text-foreground" {...props} />
);

const MemoizedCodeBlock = memo(
  ({
    className,
    children,
    highlightedHtml,
    lang, // Destructure html lang prop to prevent passing invalid BCP-47 language tag to Code component
    ...rest
  }: ComponentProps<'code'> & { highlightedHtml?: string }) => {
    const content = String(children ?? '').replace(/\n$/, '');
    const isBlock = !!className;

    if (!isBlock) {
      const decodedContent = content.replace(
        /&(?:amp;)?#(\d+);/g,
        (_, code: string) => String.fromCharCode(parseInt(code, 10))
      );
      return (
        <code className="rounded-md border border-neutral/30 bg-card/60 box-decoration-clone px-1.5 py-0.5 font-mono text-[0.875em] leading-[inherit] break-all supports-[word-break:auto-phrase]:[word-break:auto-phrase]">
          {decodedContent}
        </code>
      );
    }

    const language = (className?.replace(/lang(?:uage)?-/, '') ||
      'plaintext') as CodeLanguage;

    return (
      <Code
        {...rest}
        language={language}
        showHeader
        highlightedHtml={highlightedHtml}
        className="border"
      >
        {content}
      </Code>
    );
  },
  (prevProps, nextProps) =>
    prevProps.children === nextProps.children &&
    prevProps.className === nextProps.className &&
    prevProps.highlightedHtml === nextProps.highlightedHtml
);

type CodeRendererProps = ComponentProps<'code'> & { highlightedHtml?: string };

/**
 * Renders a code block of a document parsed ahead of time.
 *
 * `highlightedHtml` reaches this renderer through the code node's attributes:
 * a pipeline that highlights the markdown ahead of time writes it there, and
 * the block then paints without loading the highlighter in the browser.
 */
const CodeRenderer = (props: CodeRendererProps) => (
  <MemoizedCodeBlock {...props} />
);

/**
 * Renders a code block of a raw markdown string. There, `highlightedHtml` can
 * only come from the author of the text, who must not inject markup.
 */
const RawCodeRenderer = ({
  highlightedHtml: _highlightedHtml,
  ...props
}: CodeRendererProps) => <MemoizedCodeBlock {...props} />;

/**
 * Renders a blockquote.
 *
 * A multi-line quote holds block children (`<p>`, lists, code), spaced as a
 * flex column. A single-line quote holds inline children only, so it stays a
 * block box: as flex items, each inline child would land on its own line.
 */
const BlockquoteRenderer = ({
  className,
  ...props
}: ComponentProps<'blockquote'>) => (
  <blockquote
    className={cn(
      'mt-5 gap-3 border-s-4 border-card ps-5 text-muted-foreground has-[>p]:flex has-[>p]:flex-col [&_strong]:text-neutral',
      className
    )}
    {...props}
  />
);

const UlRenderer = ({ className, ...props }: ComponentProps<'ul'>) => (
  <ul
    className={cn(
      'mt-5 flex list-item flex-col gap-3 ps-5 marker:text-neutral/80',
      className
    )}
    {...props}
  />
);

const OlRenderer = ({ className, ...props }: ComponentProps<'ol'>) => (
  <ol
    className={cn(
      'mt-5 flex list-decimal flex-col gap-3 ps-5 marker:text-neutral/80',
      className
    )}
    {...props}
  />
);

const ImgRenderer = ({
  className,
  alt,
  src,
  ...props
}: ComponentProps<'img'>) => (
  <img
    {...props}
    alt={alt ?? ''}
    loading="lazy"
    decoding="async"
    className={cn(
      'm-auto max-h-[65vh] max-w-full rounded-md [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-lg',
      className
    )}
    src={
      src?.includes('github.com')
        ? src
            ?.replace('github.com', 'raw.githubusercontent.com')
            .replace('/blob/', '/') // GitHub raw URLs do not use /blob/
        : src
    }
  />
);

const createLinkRenderer = (locale?: LocalesValues) => {
  return (props: ComponentProps<'a'>) => (
    <Link
      isExternalLink={props.href?.startsWith('http')}
      underlined
      locale={locale}
      label=""
      color="text"
      {...(props as any)}
    />
  );
};

const PreRenderer = (props: ComponentProps<'pre'>) => <>{props.children}</>;
const TableRenderer = (props: ComponentProps<typeof SmartTable>) => (
  <SmartTable isRollable displayModal {...props} />
);

const TabsRenderer = (props: ComponentProps<typeof Tab>) => (
  <Tab
    {...props}
    className="rounded-xl border border-card"
    headerClassName="sticky rounded-xl top-24 z-5 bg-background/70 backdrop-blur overflow-x-auto"
  />
);
const ColumnsRenderer = ({
  className,
  ...props
}: ComponentPropsWithoutRef<'div'>) => (
  <div className={cn('flex gap-4 max-md:flex-col', className)} {...props} />
);
const ColumnRenderer = ({
  className,
  ...props
}: ComponentPropsWithoutRef<'div'>) => (
  <div className={cn('flex-1', className)} {...props} />
);

const Iframe = (props: ComponentProps<'iframe'>) => (
  <MarkDownIframe {...props} />
);

/** Markdown renderers that take no locale (headings, lists, tables…). */
export const baseMarkdownComponents = {
  h1: H1Renderer,
  h2: H2Renderer,
  h3: H3Renderer,
  h4: H4Renderer,
  h5: H5Renderer,
  h6: H6Renderer,
  strong: StrongRenderer,
  blockquote: BlockquoteRenderer,
  ul: UlRenderer,
  ol: OlRenderer,
  img: ImgRenderer,
  pre: PreRenderer,
  table: TableRenderer,
  th: Th,
  tr: Tr,
  td: Td,
  hr: Hr,
  Tabs: TabsRenderer,
  Tab: Tab.Item,
  Columns: ColumnsRenderer,
  Column: ColumnRenderer,
  iframe: Iframe,
};

// Factory function to create components with dynamic props
const createMarkdownComponents = (
  isRawMarkdown: boolean,
  locale?: LocalesValues
) => ({
  ...baseMarkdownComponents,
  code: isRawMarkdown ? RawCodeRenderer : CodeRenderer,
  a: createLinkRenderer(locale),
});

type MarkdownRendererProps = {
  /**
   * Markdown text, or a document parsed ahead of time. Only the latter may
   * carry pre-highlighted code (`highlightedHtml`), rendered as is.
   */
  children: string | ParsedMarkdown;
  locale?: LocalesValues;
  forceBlock?: boolean;
  preserveFrontmatter?: boolean;
  /** Drops `<script>`, `<style>`, `<iframe>`…: set it for untrusted text. */
  tagfilter?: boolean;
  components?: ComponentProps<typeof MarkdownRendererIntlayer>['components'];
  wrapper?: ComponentProps<typeof MarkdownRendererIntlayer>['wrapper'];
};

export const getIntlayerMarkdownOptions = () => ({
  components: baseMarkdownComponents,
});

export const MarkdownRenderer: FC<MarkdownRendererProps> = ({
  children,
  locale,
  forceBlock,
  preserveFrontmatter,
  tagfilter,
  components: componentsProp,
  wrapper,
}) => {
  const isRawMarkdown = typeof children === 'string';

  /**
   * Overrides are element types: rebuilding them each render (the link
   * renderer closes over `locale`) remounts every link, and the design-system
   * dist is not run through the React Compiler, so memoize by hand.
   */
  const components = useMemo(
    () => ({
      ...createMarkdownComponents(isRawMarkdown, locale),
      ...componentsProp,
    }),
    [isRawMarkdown, locale, componentsProp]
  );

  const markdownContent = renderMarkdown(children, {
    components,
    wrapper,
    forceBlock,
    preserveFrontmatter,
    tagfilter,
  });

  return (
    <CodeProvider>
      <TabProvider>{markdownContent}</TabProvider>
    </CodeProvider>
  );
};
