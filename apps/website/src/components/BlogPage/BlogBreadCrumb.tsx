import type {
  BreadcrumbLink,
  BreadcrumbProps,
} from '@intlayer/design-system/breadcrumb';
import {
  Website_Blog_Path,
  Website_Blog_Root,
} from '@intlayer/design-system/routes';
import { getLocalizedUrl, type LocalesValues } from 'intlayer';
import { type FC, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ArticleBreadcrumb } from '../DocPage/ArticleBreadcrumb';
import { getBlogSubSection } from './blogData';
import type { BlogNavMetadata, Section } from './types';

type BlogBreadCrumbProps = {
  activeSections: string[];
  blogData: Section<BlogNavMetadata>;
  locale: LocalesValues;
} & Omit<BreadcrumbProps, 'links'>;

export const BlogBreadCrumb: FC<BlogBreadCrumbProps> = ({
  activeSections,
  blogData,
  locale,
  ...props
}) => {
  const { blog } = useIntlayer('article-breadcrumb');

  const breadcrumbsLinks: BreadcrumbLink[] = useMemo(
    () => [
      {
        text: blog.value,
        href: getLocalizedUrl(Website_Blog_Path, locale),
      },
      ...activeSections
        .filter((el) => el !== 'index')
        .map((_, index) => activeSections.slice(0, index + 1))
        .map((el) => {
          const blogSection = getBlogSubSection(blogData, el);
          const sectionUrl = blogSection?.default?.url;

          if (blogSection?.title) {
            return {
              text: blogSection.title,
              href: sectionUrl,
            };
          }

          const lastItem = el[el.length - 1];
          const titleCapitalized =
            lastItem.charAt(0).toUpperCase() + lastItem.slice(1);
          const title = titleCapitalized?.replace(/-/g, ' ');

          return {
            text: title ?? '-',
            href: getLocalizedUrl(
              `${Website_Blog_Root}/${el.join('/')}`,
              locale
            ),
          };
        }),
    ],
    [activeSections, blog, blogData, locale]
  );

  return (
    <ArticleBreadcrumb links={breadcrumbsLinks} locale={locale} {...props} />
  );
};
