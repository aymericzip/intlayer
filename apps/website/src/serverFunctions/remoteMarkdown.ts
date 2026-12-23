import { createServerFn } from '@tanstack/react-start';
import type { LocalesValues } from 'intlayer';
import { type ParsedMarkdown, parseMarkdown } from 'react-intlayer/markdown';
import { urlRenamer } from '~/utils/markdown';
import {
  assertSafeRemoteMarkdownUrl,
  fetchRemoteMarkdown,
} from '~/utils/remoteMarkdownUrl';

export type RemoteMarkdownResult =
  | {
      status: 'success';
      markdownParsed: ParsedMarkdown;
      codeStyleSheet: string;
    }
  | { status: 'error'; message: string };

/**
 * Fetches a public markdown document and prepares it for `DocumentationRender`.
 *
 * Deliberately not wrapped in `staticFunctionMiddleware`: the target is an
 * arbitrary URL, so the result is request-time by nature and must never be
 * baked into the prerender cache. Failures are returned rather than thrown so
 * the route can render them without tripping the error boundary.
 */
export const loadRemoteMarkdown = createServerFn()
  .validator((data: { locale: LocalesValues; url: string }) => data)
  .handler(async ({ data: { locale, url } }): Promise<RemoteMarkdownResult> => {
    try {
      const source = assertSafeRemoteMarkdownUrl(url);
      const markdown = urlRenamer(await fetchRemoteMarkdown(source), locale);
      const markdownParsed = parseMarkdown(markdown);

      const { highlightMarkdownCodeBlocks } =
        await import('~/utils/highlightMarkdown');
      const codeStyleSheet = await highlightMarkdownCodeBlocks(markdownParsed);

      return { status: 'success', markdownParsed, codeStyleSheet };
    } catch (error) {
      return {
        status: 'error',
        message: error instanceof Error ? error.message : String(error),
      };
    }
  });
