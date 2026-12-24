import {
  Website_ABTesting_Path,
  Website_Analytics_Path,
  Website_Blog_Path,
  Website_Studio_Path,
  Website_CMS_Path,
  Website_Contributors_Path,
  Website_Database_Path,
  Website_Demo_Path,
  Website_Doc_Path,
  Website_FeatureFlags_Path,
  Website_FrequentQuestions_Path,
  Website_Home_Path,
  Website_I18nextFormatter_Path,
  Website_ICUFormatter_Path,
  Website_IntlayerFormatter_Path,
  Website_Markdown_Path,
  Website_MessageConverter_Path,
  Website_Playground_Path,
  Website_POFormatter_Path,
  Website_Scanner_Path,
  Website_TMS_Path,
  Website_Translate_Path,
  Website_VueI18nFormatter_Path,
} from '@intlayer/design-system/routes';
import {
  getBlogMetadataBySlug,
  getDocMetadataBySlug,
  getFrequentQuestionMetadataBySlug,
  getLegalMetadataBySlug,
} from '@intlayer/docs';
import type { SitemapUrlEntry } from 'intlayer';

const toISO = (date: Date | string): string =>
  date instanceof Date ? date.toISOString() : date;

/**
 * Keeps only the files exposed as their own page.
 *
 * A markdown file without `slugs` front matter — `readme.md`, or a page still
 * being drafted — resolves to a `relativeUrl` of `/`, which would otherwise
 * duplicate the home page in the sitemap and in the prerender list.
 *
 * @param filesMetadata - Metadata of every file of a documentation section.
 * @returns The metadata of the files owning a dedicated URL.
 */
const filterRoutableFiles = <FileMetadataType extends { slugs: string[] }>(
  filesMetadata: FileMetadataType[]
): FileMetadataType[] =>
  filesMetadata.filter((fileMetadata) => fileMetadata.slugs.length > 0);

/**
 * Drops entries whose path was already emitted, keeping the first occurrence.
 *
 * A path can legitimately appear in two sources — a static entry that is also a
 * documentation page, a doc and an FAQ resolving to the same slug — and a
 * duplicated `<loc>` makes search engines pick between two conflicting
 * `lastmod` values.
 *
 * @param entries - The concatenated sitemap entries, most authoritative first.
 * @returns The entries with a unique path each.
 */
const dedupeEntriesByPath = (entries: SitemapUrlEntry[]): SitemapUrlEntry[] => {
  const seenPaths = new Set<string>();

  return entries.filter((entry) => {
    if (seenPaths.has(entry.path)) return false;

    seenPaths.add(entry.path);
    return true;
  });
};

/**
 * Rebuilds the locale-neutral path of a content file.
 *
 * `relativeUrl` is localized as it is built — `getLocalizedUrl(path, 'en')` —
 * so it carries an `/en` prefix on every build whose default locale is not
 * English, which is the case of the Chinese deployment. The prerender list then
 * prefixes it a second time, baking `/en/doc/...` and `/en/en/doc/...` while no
 * page of the default locale is prerendered at all. Deriving the path from the
 * slugs keeps it canonical whatever the default locale of the build, which is
 * what both consumers below expect.
 *
 * @param fileMetadata - Metadata of a routable documentation file.
 * @returns The path below the site root, e.g. `/doc/environment/nextjs`.
 */
const toCanonicalPath = ({ slugs }: { slugs: string[] }): string =>
  `/${slugs.join('/')}`;

/**
 * Converts the `priority` front matter of a content file to a sitemap
 * priority.
 *
 * Front matter holds an integer from 1 to 10, the sitemap protocol expects a
 * value from 0.0 to 1.0. Files without the field fall back to the default of
 * their section.
 *
 * @param fileMetadata - Metadata of a routable documentation file.
 * @param fallbackPriority - Front matter priority used when the file has none.
 * @returns The sitemap priority, e.g. `0.8` for `priority: 8`.
 */
const toSitemapPriority = (
  { priority }: { priority?: number },
  fallbackPriority: number
): number => {
  const frontMatterPriority =
    typeof priority === 'number' && Number.isFinite(priority)
      ? priority
      : fallbackPriority;

  return Math.min(Math.max(frontMatterPriority, 1), 10) / 10;
};

/**
 * Static sitemap entries shared between the sitemap route and prerender config.
 * `lastmod` is omitted here and added dynamically at call time.
 *
 * Deliberately absent, do not re-add:
 * - `Website_NotFound_Path` — disallowed by `routes/robots[.]txt.ts`, and a
 *   sitemap must never submit a URL robots.txt blocks.
 * - `Website_Doc_Search_Path` — an internal search result page, which Google's
 *   guidelines ask to keep out of the index.
 * - `Website_Doc_Path` — `/doc/get-started` is already emitted by the docs
 *   metadata below, with a real `lastmod` rather than the build time.
 */
export const staticSitemapEntries: Omit<SitemapUrlEntry, 'lastmod'>[] = [
  { path: Website_Home_Path, changefreq: 'monthly', priority: 1 },
  { path: '/llms.txt', changefreq: 'monthly', priority: 0.1 },
  { path: Website_Contributors_Path, changefreq: 'weekly', priority: 0.2 },
  { path: Website_Studio_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_CMS_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_TMS_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_Translate_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_Markdown_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_Analytics_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_ABTesting_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_FeatureFlags_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_Database_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_Demo_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_Playground_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_Scanner_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_MessageConverter_Path, changefreq: 'monthly', priority: 0.8 },
  {
    path: Website_IntlayerFormatter_Path,
    changefreq: 'monthly',
    priority: 0.8,
  },
  { path: Website_ICUFormatter_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_I18nextFormatter_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_VueI18nFormatter_Path, changefreq: 'monthly', priority: 0.8 },
  { path: Website_POFormatter_Path, changefreq: 'monthly', priority: 0.8 },
  {
    path: Website_FrequentQuestions_Path,
    changefreq: 'monthly',
    priority: 0.8,
  },
  { path: Website_Blog_Path, changefreq: 'weekly', priority: 0.8 },
];

/**
 * Static paths eligible for prerendering (excludes utility / error pages).
 * These are paths without a locale prefix — localeFlatMap adds prefixes in vite.config.ts.
 */
export const staticPrerenderPaths: string[] = [
  Website_Home_Path,
  Website_Studio_Path,
  Website_CMS_Path,
  Website_TMS_Path,
  Website_Markdown_Path,
  Website_Analytics_Path,
  Website_ABTesting_Path,
  Website_FeatureFlags_Path,
  Website_Database_Path,
  Website_Demo_Path,
  Website_Playground_Path,
  Website_Scanner_Path,
  Website_MessageConverter_Path,
  Website_IntlayerFormatter_Path,
  Website_ICUFormatter_Path,
  Website_I18nextFormatter_Path,
  Website_VueI18nFormatter_Path,
  Website_POFormatter_Path,
  Website_Doc_Path,
  Website_Blog_Path,
  Website_FrequentQuestions_Path,
  Website_Contributors_Path,
];

/** Sections the sitemap is split into, one child sitemap each. */
export const sitemapSections = [
  'pages',
  'docs',
  'blog',
  'frequent-questions',
] as const;

export type SitemapSection = (typeof sitemapSections)[number];

export const isSitemapSection = (value: unknown): value is SitemapSection =>
  sitemapSections.includes(value as SitemapSection);

/**
 * Builds the sitemap entries of every section: static pages and legal texts,
 * docs, blog posts and FAQ.
 *
 * Split so each section is a child sitemap of an index, which lets Search
 * Console report indexing coverage per section instead of for 5 000+ URLs at
 * once. A path is kept in the first section emitting it.
 */
export const buildSitemapEntriesBySection = async (): Promise<
  Record<SitemapSection, SitemapUrlEntry[]>
> => {
  const now = new Date().toISOString();

  const [docs, blogs, legal, frequentQuestions] = await Promise.all([
    getDocMetadataBySlug([]).then(filterRoutableFiles),
    getBlogMetadataBySlug([]).then(filterRoutableFiles),
    getLegalMetadataBySlug([]).then(filterRoutableFiles),
    getFrequentQuestionMetadataBySlug([]).then(filterRoutableFiles),
  ]);

  const entriesBySection: Record<SitemapSection, SitemapUrlEntry[]> = {
    pages: [
      ...staticSitemapEntries.map((entry) => ({ ...entry, lastmod: now })),
      ...legal.map((legalEl) => ({
        path: toCanonicalPath(legalEl),
        lastmod: toISO(legalEl.updatedAt),
        changefreq: 'monthly',
        priority: toSitemapPriority(legalEl, 1),
      })),
    ],
    docs: docs.map((doc) => ({
      path: toCanonicalPath(doc),
      lastmod: toISO(doc.updatedAt),
      changefreq: 'monthly',
      priority: toSitemapPriority(doc, 2),
    })),
    blog: blogs.map((blog) => ({
      path: toCanonicalPath(blog),
      lastmod: toISO(blog.updatedAt),
      changefreq: 'monthly',
      priority: toSitemapPriority(blog, 8),
    })),
    'frequent-questions': frequentQuestions.map((faq) => ({
      path: toCanonicalPath(faq),
      lastmod: toISO(faq.updatedAt),
      changefreq: 'monthly',
      priority: toSitemapPriority(faq, 4),
    })),
  };

  const keptEntries = new Set(
    dedupeEntriesByPath(
      sitemapSections.flatMap((section) => entriesBySection[section])
    )
  );

  return Object.fromEntries(
    sitemapSections.map((section) => [
      section,
      entriesBySection[section].filter((entry) => keptEntries.has(entry)),
    ])
  ) as Record<SitemapSection, SitemapUrlEntry[]>;
};

/**
 * Builds the full list of sitemap entries including dynamic docs / blog / FAQ / legal pages.
 */
export const buildSitemapEntries = async (): Promise<SitemapUrlEntry[]> => {
  const entriesBySection = await buildSitemapEntriesBySection();

  return sitemapSections.flatMap((section) => entriesBySection[section]);
};

/**
 * Returns all dynamic route paths (docs, blogs, FAQ, legal) for use in vite.config.ts prerendering.
 * Paths are canonical — no locale prefix — as `localeFlatMap` in
 * `vite.config.ts` prefixes each of them once per locale.
 */
export async function buildDynamicPrerenderPaths(): Promise<string[]> {
  const [docs, blogs, legal, frequentQuestions] = await Promise.all([
    getDocMetadataBySlug([]).then(filterRoutableFiles),
    getBlogMetadataBySlug([]).then(filterRoutableFiles),
    getLegalMetadataBySlug([]).then(filterRoutableFiles),
    getFrequentQuestionMetadataBySlug([]).then(filterRoutableFiles),
  ]);

  return [
    ...docs.map(toCanonicalPath),
    ...blogs.map(toCanonicalPath),
    ...legal.map(toCanonicalPath),
    ...frequentQuestions.map(toCanonicalPath),
  ];
}
