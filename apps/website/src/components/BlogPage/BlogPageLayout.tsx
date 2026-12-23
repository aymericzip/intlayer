import type { LocalesValues } from 'intlayer';
import { type FC, type ReactNode, Suspense, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DocPageLayoutShell } from '~/components/DocPage/DocPageLayoutShell';
import { getSpriteLogos } from '~/components/DocPage/FrameworkFilter';
import { SpriteLogosProvider } from '~/components/DocPage/FrameworkFilter/SpriteLogosContext';
import { BlogBreadCrumb } from './BlogBreadCrumb';
import { BlogCommentSection } from './BlogCommentSection';
import { getBlogSection } from './blogData';
import { BlogNavList } from './BlogNavList';
import { LastPosts, RelatedPosts } from './RelatedPosts';
import type { BlogNavMetadata, Section } from './types';

type BlogPageLayoutProps = {
  children?: ReactNode;
  blogData: Section<BlogNavMetadata>;
  activeSlugs?: string[];
  locale: LocalesValues;
  displayAsideNavigation?: boolean;
  /**
   * docKey of the currently-displayed post, used to exclude it from related
   * posts. When omitted related posts are still shown but may include the
   * current post.
   */
  currentBlogDocKey?: string;
  /** Content rendered after the main article area, outside the max-w-3xl constraint. */
  trailingContent?: ReactNode;
};

export const BlogPageLayout: FC<BlogPageLayoutProps> = ({
  children,
  blogData,
  locale,
  activeSlugs = [],
  displayAsideNavigation = true,
  currentBlogDocKey,
  trailingContent,
}) => {
  const { onThisPage } = useIntlayer('doc-page-layout', locale);
  const { blog: allBlogs } = getBlogSection(blogData);
  const blogSlug = activeSlugs.join('/');

  const spriteLogos = useMemo(() => getSpriteLogos(blogData), [blogData]);

  return (
    <SpriteLogosProvider value={spriteLogos}>
      <DocPageLayoutShell
        nav={
          <BlogNavList
            blogData={blogData}
            activeSlugs={['blog', ...activeSlugs]}
          />
        }
        navAriaLabel="Blog"
        asideAriaLabel={onThisPage.value}
        breadcrumb={
          <BlogBreadCrumb
            activeSections={activeSlugs}
            blogData={blogData}
            locale={locale}
          />
        }
        innerTrailingContent={
          currentBlogDocKey ? <BlogCommentSection blogSlug={blogSlug} /> : null
        }
        trailingContent={
          <>
            {currentBlogDocKey && allBlogs.length > 1 && (
              <Suspense>
                <RelatedPosts
                  allBlogs={allBlogs}
                  currentDocKey={currentBlogDocKey}
                  locale={locale}
                />
              </Suspense>
            )}

            {allBlogs.length > (currentBlogDocKey ? 1 : 0) && (
              <Suspense>
                <LastPosts
                  allBlogs={allBlogs}
                  currentDocKey={currentBlogDocKey}
                  locale={locale}
                />
              </Suspense>
            )}

            {trailingContent}
          </>
        }
        displayAsideNavigation={displayAsideNavigation}
      >
        {children}
      </DocPageLayoutShell>
    </SpriteLogosProvider>
  );
};
