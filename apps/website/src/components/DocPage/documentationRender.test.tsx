import { describe, expect, it, vi } from 'bun:test';
import { parse } from 'node-html-parser';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { DocHeaderProps } from './DocHeader/DocHeader';
import { DocumentationRender } from './DocumentationRender';

vi.mock('./DocHeader/DocHeader', () => ({
  DocHeader: ({ children }: { children: ReactNode }) => (
    <header>{children}</header>
  ),
}));

vi.mock('react-intlayer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-intlayer')>()),
  useLocale: () => ({ locale: 'en' }),
}));

const header: DocHeaderProps = {
  docKey: 'article',
  title: 'Metadata title',
  url: '/doc/article',
  relativeUrl: '/doc/article',
  githubUrl: '',
  slugs: ['doc', 'article'],
  description: '',
  keywords: [],
  createdAt: '',
  updatedAt: '',
};

describe('DocumentationRender article title', () => {
  it('keeps the authored title, its anchor and inline markup in the header', () => {
    const page = parse(
      renderToStaticMarkup(
        <DocumentationRender header={header}>
          {'# An *authored* title\n\nIntro.\n\n## Section'}
        </DocumentationRender>
      )
    );

    expect(page.querySelectorAll('h1')).toHaveLength(1);
    expect(page.querySelector('header h1')?.id).toBe('an-authored-title');
    expect(page.querySelector('header h1 em')?.textContent).toBe('authored');
    expect(page.querySelector('p')?.textContent).toBe('Intro.');
    expect(page.querySelector('h2')?.textContent).toBe('Section');
  });

  it('uses the metadata title when the article starts with a section', () => {
    const page = parse(
      renderToStaticMarkup(
        <DocumentationRender header={header}>
          {'## Section'}
        </DocumentationRender>
      )
    );

    expect(page.querySelector('header h1')?.textContent).toBe(header.title);
    expect(page.querySelector('h2')?.textContent).toBe('Section');
  });

  it('renders standalone markdown without an article header', () => {
    const page = parse(
      renderToStaticMarkup(
        <DocumentationRender>{'# Standalone title'}</DocumentationRender>
      )
    );

    expect(page.querySelector('header')).toBeNull();
    expect(page.querySelector('h1')?.textContent).toBe('Standalone title');
  });
});
