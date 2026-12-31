import type {
  BreadcrumbLink,
  BreadcrumbProps,
} from '@intlayer/design-system/breadcrumb';
import {
  Website_Doc_Path,
  Website_Doc_Root,
} from '@intlayer/design-system/routes';
import { getLocalizedUrl, type LocalesValues } from 'intlayer';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ArticleBreadcrumb } from './ArticleBreadcrumb';
import { getDocSubSection } from './docData';
import type { NavSection } from './types';

type DocBreadCrumbProps = {
  activeSections: string[];
  docData: NavSection;
  locale: LocalesValues;
} & Omit<BreadcrumbProps, 'links'>;

export const DocBreadCrumb: FC<DocBreadCrumbProps> = ({
  activeSections,
  docData,
  locale,
  ...props
}) => {
  const { documentation } = useIntlayer('article-breadcrumb');

  const breadcrumbsLinks: BreadcrumbLink[] = [
    {
      text: documentation.value,
      href: getLocalizedUrl(Website_Doc_Path, locale),
    },
    ...activeSections
      .filter((el) => el !== 'index')
      .map((_, index) => activeSections.slice(0, index + 1))
      .map((el) => {
        const docSection = getDocSubSection(docData, el);

        if (docSection?.title) {
          const sectionUrl = docSection.default?.url;
          return {
            text: docSection.title,
            href: sectionUrl,
          };
        }

        const lastItem = el[el.length - 1];
        const titleCapitalized =
          lastItem.charAt(0).toUpperCase() + lastItem.slice(1);
        const title = titleCapitalized?.replace(/-/g, ' ');

        return {
          text: title ?? '-',
          href: getLocalizedUrl(`${Website_Doc_Root}/${el.join('/')}`, locale),
        };
      }),
  ];

  return (
    <ArticleBreadcrumb links={breadcrumbsLinks} locale={locale} {...props} />
  );
};
