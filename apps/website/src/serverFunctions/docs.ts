import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { getIntlayer, type LocalesValues } from 'intlayer';
import { parseMarkdown } from 'react-intlayer/markdown';
import {
  getPreviousNextDocMetadata,
  toNavSection,
} from '~/components/DocPage/docData';
import { getTechLinkTargets } from '~/components/DocPage/TechLink/techLinkTargets';
import type { Section } from '~/components/DocPage/types';
import { toAdjacentPage } from '~/utils/adjacentPage';
import { getArticleBenchmarkComparison } from '~/utils/getBenchmarkComparison';
import { urlRenamer } from '~/utils/markdown';

export const loadDocPage = createServerFn()
  .validator((data: { locale: string; slugs: string[] }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: { locale, slugs } }) => {
    const { getDoc, getDocMetadata, getDocMetadataBySlug, getAuthor } =
      await import('@intlayer/docs');

    const docsData = await getDocMetadataBySlug(
      ['doc', ...slugs],
      locale,
      true
    );
    const exactMatch =
      docsData.find(
        (doc) => doc.slugs.join('/') === ['doc', ...slugs].join('/')
      ) ?? null;

    if (!exactMatch) {
      return {
        exactMatch: null,
        redirectUrl: docsData[0]?.relativeUrl,
        content: null,
      };
    }

    const { highlightMarkdownCodeBlocks } =
      await import('~/utils/highlightMarkdown');

    const defaultDocData = await getDocMetadata(exactMatch.docKey as any);
    const file = await getDoc(exactMatch.docKey as any, locale);
    const docContent = urlRenamer(file, locale);
    const docParsed = parseMarkdown(docContent);

    // Highlighting here rather than in the browser keeps Shiki's WASM engine
    // and grammars off the critical path of every documentation page.
    const codeStyleSheet = await highlightMarkdownCodeBlocks(docParsed);

    const benchmarkComparison = await getArticleBenchmarkComparison(
      docContent,
      locale
    );

    const techLinkTargets = await getTechLinkTargets(
      docContent,
      locale as LocalesValues
    );

    const { prevDocData, nextDocData } = getPreviousNextDocMetadata(
      exactMatch.docKey as any,
      locale
    );

    const exactMatchWithAuthor = {
      ...exactMatch,
      author: exactMatch.author ? getAuthor(exactMatch.author) : undefined,
    };

    return {
      exactMatch: exactMatchWithAuthor,
      redirectUrl: undefined,
      content: {
        baseUpdatedAt: defaultDocData?.updatedAt,
        docParsed,
        codeStyleSheet,
        benchmarkComparison,
        techLinkTargets,
        // The neighbours are links: their title and URL are all the page reads
        prevDoc: toAdjacentPage(prevDocData.title, prevDocData.docs),
        nextDoc: toAdjacentPage(nextDocData.title, nextDocData.docs),
      },
    };
  });

export const loadNavData = createServerFn()
  .validator((data: { locale: string }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: { locale } }) => {
    const docData = (await getIntlayer('doc-data', locale)) as Section;

    return toNavSection(docData);
  });

export const loadDocRaw = createServerFn()
  .validator((data: { locale: string; slugs: string[] }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: { locale, slugs } }) => {
    const { getDoc, getDocMetadata, getDocMetadataBySlug, getDocsKeys } =
      await import('@intlayer/docs');

    const normalizedSlugs = ['doc', ...slugs];
    let metadata = null as Awaited<ReturnType<typeof getDocMetadata>> | null;

    try {
      const matches = await getDocMetadataBySlug(normalizedSlugs, locale, true);
      if (matches?.length > 0) metadata = matches[0];
    } catch {}

    if (!metadata) {
      const pathFromSlugs = slugs.join('/');
      const potentialDocKey = `./docs/en/${pathFromSlugs}.md`;
      const docsKeys = getDocsKeys();

      if (docsKeys.includes(potentialDocKey as any)) {
        metadata = await getDocMetadata(potentialDocKey as any, locale);
      } else {
        const lowerPotentialKey = potentialDocKey.toLowerCase();
        const matchedKey = docsKeys.find(
          (key) => key.toLowerCase() === lowerPotentialKey
        );
        if (matchedKey) {
          metadata = await getDocMetadata(matchedKey as any, locale);
        }
      }
    }

    if (!metadata) return null;

    const file = await getDoc(metadata.docKey as any, locale);
    return { metadata, file };
  });
