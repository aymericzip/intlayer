'use client';

import {
  Bot,
  Globe,
  Languages,
  type IconComponent,
  Map,
  Package,
} from '@components/Icons';
import type { HTMLProps, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CodeBlock, type CodeLanguage } from '../IDE';
import type { ScanCheckId } from './types';

export type ScanCheckDefinition = {
  id: ScanCheckId;
  label: ReactNode;
  /** What the check verifies, and why it matters. */
  description?: ReactNode;
};

export type ScanCheckGroup = {
  id: 'metadata' | 'links' | 'robots' | 'sitemap' | 'bundle';
  title: ReactNode;
  description: ReactNode;
  Icon: IconComponent;
  checks: ScanCheckDefinition[];
};

/** Decodes the numeric entities left in inline code by the content. */
const decodeInlineCode = (text: string): string =>
  text.replace(/&(?:amp;)?#(\d+);/g, (_, code: string) =>
    String.fromCodePoint(Number(code))
  );

/** Elements of the check descriptions, which are written in Markdown. */
const markdownComponents = {
  code: ({ className, children }: HTMLProps<HTMLElement>) => {
    const content = String(children ?? '').replace(/\n$/, '');

    return className ? (
      <CodeBlock
        lang={className.replace('lang-', '') as CodeLanguage}
        className="my-2 rounded-xl bg-text/5 p-3 text-xs"
        dir="ltr"
      >
        {content}
      </CodeBlock>
    ) : (
      <code
        dir="ltr"
        className="rounded-md bg-text/6 box-decoration-clone px-1.5 py-0.5 font-mono text-[0.9em] text-text"
      >
        {decodeInlineCode(content)}
      </code>
    );
  },
  pre: ({ children }: HTMLProps<HTMLElement>) => <>{children}</>,
  // A block of code cannot be nested in a `<p>`.
  p: ({ children }: HTMLProps<HTMLElement>) => <div>{children}</div>,
};

/** Every check of the scanner, by subject, in the language of the interface. */
export const useScanCheckGroups = (): ScanCheckGroup[] => {
  const { groups, checks, sitemapLocales } = useIntlayer('scan-report');
  const { fields, fieldsDescription, robotsLabels, sitemapLabels, sections } =
    useIntlayer('analyzer-results');

  return [
    {
      id: 'metadata',
      title: groups.metadata.title,
      description: groups.metadata.description,
      Icon: Globe,
      checks: [
        {
          id: 'url_htmlLang',
          label: fields.langTag,
          description: fieldsDescription.langTag.use(markdownComponents),
        },
        {
          id: 'url_currentLocale',
          label: fields.currentLocale,
          description: fieldsDescription.currentLocale.use(markdownComponents),
        },
        {
          id: 'url_htmlDir',
          label: fields.htmlDir,
          description: fieldsDescription.htmlDir.use(markdownComponents),
        },
        {
          id: 'url_ogLocale',
          label: fields.ogLocale,
          description: fieldsDescription.ogLocale.use(markdownComponents),
        },
        {
          id: 'url_hasCanonical',
          label: fields.canonical,
          description: fieldsDescription.canonical.use(markdownComponents),
        },
        {
          id: 'url_isIndexable',
          label: checks.isIndexable.label,
          description: checks.isIndexable.description,
        },
      ],
    },
    {
      id: 'links',
      title: groups.links.title,
      description: groups.links.description,
      Icon: Languages,
      checks: [
        {
          id: 'url_hreflang',
          label: fields.hreflangs,
          description: fieldsDescription.hreflangs.use(markdownComponents),
        },
        {
          id: 'url_hasXDefault',
          label: fields.hasXDefault,
          description: fieldsDescription.hasXDefault.use(markdownComponents),
        },
        {
          id: 'url_hreflangReciprocal',
          label: fields.hreflangReciprocal,
          description:
            fieldsDescription.hreflangReciprocal.use(markdownComponents),
        },
        {
          id: 'url_translatedMetadata',
          label: checks.translatedMetadata.label,
          description: checks.translatedMetadata.description,
        },
        {
          id: 'url_hasLocalizedLinks',
          label: fields.localizedLinks,
          description: fieldsDescription.localizedLinks.use(markdownComponents),
        },
        {
          id: 'url_allAnchorsLocalized',
          label: fields.allAnchorsLocalized,
          description:
            fieldsDescription.allAnchorsLocalized.use(markdownComponents),
        },
        {
          id: 'url_hasLangSelector',
          label: fields.langSelector,
          description: fieldsDescription.langSelector.use(markdownComponents),
        },
      ],
    },
    {
      id: 'robots',
      title: sections.robots,
      description: groups.robots.description,
      Icon: Bot,
      checks: [
        {
          id: 'robots_robotsPresent',
          label: robotsLabels.accessible,
          description:
            robotsLabels.accessibleDescription.use(markdownComponents),
        },
        {
          id: 'robots_noLocalizedUrlsForgotten',
          label: robotsLabels.disallowWithoutLocaleAlternates,
          description:
            robotsLabels.disallowWithoutLocaleAlternatesDescription.use(
              markdownComponents
            ),
        },
      ],
    },
    {
      id: 'sitemap',
      title: sections.sitemap,
      description: groups.sitemap.description,
      Icon: Map,
      checks: [
        {
          id: 'sitemap_sitemapPresent',
          label: sitemapLabels.urlsDiscovered,
          description:
            sitemapLabels.urlsDiscoveredDescription.use(markdownComponents),
        },
        {
          id: 'sitemap_noLocalizedUrlsForgotten',
          label: sitemapLocales,
        },
        {
          id: 'sitemap_hasAlternates',
          label: sitemapLabels.alternatesPresent,
          description:
            sitemapLabels.alternatesPresentDescription.use(markdownComponents),
        },
        {
          id: 'sitemap_hasXDefault',
          label: sitemapLabels.xDefaultPresent,
          description:
            sitemapLabels.xDefaultPresentDescription.use(markdownComponents),
        },
      ],
    },
    {
      id: 'bundle',
      title: sections.bundleContent,
      description: groups.bundle.description,
      Icon: Package,
      checks: [
        {
          id: 'url_unusedBundleContent',
          label: fields.unusedBundleContent,
          description:
            fieldsDescription.unusedBundleContent.use(markdownComponents),
        },
      ],
    },
  ];
};
