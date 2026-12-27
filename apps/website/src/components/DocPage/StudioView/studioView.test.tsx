import { describe, expect, it } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { isHighlight, isStudioViewPage } from './studioPages';
import { StudioView } from './StudioView';

const DOCS_DIRECTORY = join(import.meta.dir, '../../../../../../docs/docs/en');

/** Every `<StudioView>` tag written in the English docs. */
const getDocumentedTags = () =>
  readdirSync(DOCS_DIRECTORY, { recursive: true, encoding: 'utf8' })
    .filter((filePath) => filePath.endsWith('.md'))
    .flatMap((filePath) =>
      [
        ...readFileSync(join(DOCS_DIRECTORY, filePath), 'utf8').matchAll(
          /^<StudioView([^>]*)\/>/gm
        ),
      ].map(([, attributes = '']) => ({
        filePath,
        page: attributes.match(/page="([^"]*)"/)?.[1],
        highlight: attributes.match(/highlight="([^"]*)"/)?.[1],
      }))
    );

describe('StudioView', () => {
  it('links to the real page before its window is loaded', () => {
    const markup = renderToStaticMarkup(
      <StudioView page="projects#access-keys" highlight="create" />
    );

    expect(markup).toContain('/projects#access-keys"');
    expect(markup).toContain('studio.intlayer.org/projects#access-keys');
  });

  it('has a button to enlarge the view', () => {
    const markup = renderToStaticMarkup(<StudioView page="profile" />);

    expect(markup.match(/aria-label="Enlarge"/g)).toHaveLength(1);
  });

  it('renders nothing for an unknown page', () => {
    expect(renderToStaticMarkup(<StudioView page="unknown" />)).toBe('');
    expect(renderToStaticMarkup(<StudioView />)).toBe('');
  });

  it('only gets known pages and highlights from the docs', () => {
    const tags = getDocumentedTags();

    expect(tags.length).toBeGreaterThan(0);
    expect(
      tags.filter(
        ({ page, highlight }) =>
          !isStudioViewPage(page) ||
          (highlight !== undefined && !isHighlight(highlight))
      )
    ).toEqual([]);
  });
});
