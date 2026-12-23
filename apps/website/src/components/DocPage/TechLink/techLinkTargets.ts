import type { DocMetadata } from '@intlayer/docs';
import { getIntlayer, type LocalesValues } from 'intlayer';

/** Reads a string, possibly wrapped in an Intlayer node. */
const getStringValue = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value || undefined;
  if (typeof value === 'object' && value !== null && 'value' in value) {
    return getStringValue(value.value);
  }
  return undefined;
};

const findMatchingDoc = (
  allDocs: DocMetadata[],
  target: string
): DocMetadata | undefined => {
  if (!target || !Array.isArray(allDocs)) return undefined;
  const cleanTarget = target.trim();
  const cleanTargetNoExt = cleanTarget.replace(/\.(md|mdx)$/, '');

  // Direct matches
  const direct = allDocs.find((d) => {
    if (!d) return false;
    const docKey = getStringValue(d.docKey);
    const githubUrl = getStringValue(d.githubUrl);
    const relativeUrl = getStringValue(d.relativeUrl);
    const url = getStringValue(d.url);

    return (
      docKey === cleanTarget ||
      docKey?.replace(/\.(md|mdx)$/, '') === cleanTargetNoExt ||
      githubUrl === cleanTarget ||
      githubUrl?.replace(/\.(md|mdx)$/, '') === cleanTargetNoExt ||
      relativeUrl === cleanTarget ||
      url === cleanTarget
    );
  });
  if (direct) return direct;

  // Extract base filename without extension
  const targetFile = cleanTarget
    .split('/')
    .pop()
    ?.replace(/\.(md|mdx)$/, '');
  if (!targetFile) return undefined;

  const targetFileNorm = targetFile.replace(/-/g, '_');

  return allDocs.find((d) => {
    if (!d) return false;
    const docKey = getStringValue(d.docKey);
    if (docKey) {
      const docFile = docKey
        .split('/')
        .pop()
        ?.replace(/\.(md|mdx)$/, '');
      if (
        docFile &&
        (docFile === targetFile ||
          docFile.replace(/-/g, '_') === targetFileNorm)
      ) {
        return true;
      }
    }

    const slugs = d.slugs;
    if (Array.isArray(slugs) && slugs.length > 0) {
      const lastSlug = getStringValue(slugs[slugs.length - 1]);
      if (
        lastSlug &&
        (lastSlug === targetFile ||
          lastSlug.replace(/-/g, '_') === targetFileNorm)
      ) {
        return true;
      }
    }

    return false;
  });
};

/**
 * Doc and blog metadata of one locale, that tech links resolve against.
 *
 * Awaited in `Promise.all`, `getIntlayer` is rewritten to per-locale chunks by
 * the build plugins, whereas a synchronous read would ship every locale.
 */
export const getLinkableDocs = async (
  locale: LocalesValues
): Promise<DocMetadata[]> => {
  const [docMetadata, blogMetadata] = await Promise.all([
    getIntlayer('doc-metadata', locale) as PromiseLike<DocMetadata[]>,
    getIntlayer('blog-metadata', locale) as PromiseLike<DocMetadata[]>,
  ]);

  return [...docMetadata, ...blogMetadata];
};

/** What a card shows of the doc or blog page it links to. */
export type TechLinkTarget = {
  title?: string;
  description?: string;
  relativeUrl?: string;
};

/** Pages linked from an article, indexed by link target as written in it. */
export type TechLinkTargets = Record<string, TechLinkTarget>;

/**
 * Resolves the doc or blog page a link points to.
 *
 * @param linkableDocs - Doc and blog metadata of the current locale.
 * @param target - URL, doc key or file name of the page.
 * @returns The fields a card displays, or undefined for an unknown page.
 */
export const resolveTechLinkTarget = (
  linkableDocs: DocMetadata[],
  target: string
): TechLinkTarget | undefined => {
  const metadata = findMatchingDoc(linkableDocs, target);

  return (
    metadata && {
      title: getStringValue(metadata.title),
      description: getStringValue(metadata.description),
      relativeUrl: getStringValue(metadata.relativeUrl),
    }
  );
};

/** Matches `](target)` links, and `href`, `to` and `doc` attributes. */
const LINK_TARGET_PATTERN =
  /\]\(\s*<?([^)\s>]+)|\b(?:href|to|doc)=(?:"([^"]+)"|'([^']+)')/g;

/** Lists the distinct link targets of a markdown document. */
export const extractLinkTargets = (markdown: string): string[] => [
  ...new Set(
    Array.from(
      markdown.matchAll(LINK_TARGET_PATTERN),
      ([, markdownTarget, doubleQuotedTarget, singleQuotedTarget]) =>
        markdownTarget ?? doubleQuotedTarget ?? singleQuotedTarget
    )
  ),
];

/**
 * Resolves every doc and blog link of an article ahead of rendering.
 *
 * Cards then render from the article's own data: without it, the browser
 * downloads the metadata of the whole documentation to draw them.
 *
 * @param markdown - Markdown of the article, URLs already localized.
 * @param locale - Locale of the article.
 */
export const getTechLinkTargets = async (
  markdown: string,
  locale: LocalesValues
): Promise<TechLinkTargets> => {
  const linkableDocs = await getLinkableDocs(locale);
  const targets: TechLinkTargets = {};

  for (const linkTarget of extractLinkTargets(markdown)) {
    // In-page anchors and media never render as cards
    if (/^#|\.(?:png|jpe?g|gif|svg|webp|mp4)(?:$|\?)/i.test(linkTarget))
      continue;

    const target = resolveTechLinkTarget(linkableDocs, linkTarget);
    if (target) targets[linkTarget] = target;
  }

  return targets;
};
