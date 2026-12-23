import { describe, expect, it, vi } from 'bun:test';
import type { DocMetadata } from '@intlayer/docs';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('react-intlayer', () => ({
  useLocale: () => ({ locale: 'en' }),
  useIntlayer: () => ({}),
}));
vi.mock('~/components/Link/Link', () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));

const { extractLinkTargets, resolveTechLinkTarget } =
  await import('./techLinkTargets');
const { TechLink } = await import('./TechLink');
const { TechLinkTargetsProvider } = await import('./TechLinkTargetsContext');
const { SpriteLogosProvider } =
  await import('../FrameworkFilter/SpriteLogosContext');

const viteMetadata = {
  docKey: './docs/en/intlayer_with_vite+vue.md',
  title: 'Translate your Vite and Vue app',
  description: 'Vue guide',
  slugs: ['doc', 'environment', 'vite-and-vue'],
  relativeUrl: '/doc/environment/vite-and-vue',
  url: 'https://intlayer.org/doc/environment/vite-and-vue',
} as unknown as DocMetadata;

const linkableDocs = [viteMetadata];

describe('extractLinkTargets', () => {
  it('lists markdown links and card attributes once each', () => {
    expect(
      extractLinkTargets(
        '[a](/doc/a) [b](/doc/b "title") [a again](/doc/a)\n<TechLink href="/doc/c" /> <TechLink doc=\'d.md\' />'
      )
    ).toEqual(['/doc/a', '/doc/b', '/doc/c', 'd.md']);
  });
});

describe('resolveTechLinkTarget', () => {
  it('keeps what a card displays', () => {
    expect(
      resolveTechLinkTarget(linkableDocs, '/doc/environment/vite-and-vue')
    ).toEqual({
      title: 'Translate your Vite and Vue app',
      description: 'Vue guide',
      relativeUrl: '/doc/environment/vite-and-vue',
    });
  });

  it('ignores unknown pages', () => {
    expect(resolveTechLinkTarget(linkableDocs, 'https://example.com')).toBe(
      undefined
    );
    expect(resolveTechLinkTarget(linkableDocs, '')).toBe(undefined);
  });
});

describe('TechLink inside a resolved article', () => {
  it('renders the page from the article data and references the sprite', () => {
    const markup = renderToStaticMarkup(
      <SpriteLogosProvider value={new Set(['vite'])}>
        <TechLinkTargetsProvider
          value={{ '/doc/x': { title: 'Vite guide', description: 'Text' } }}
        >
          <TechLink href="/doc/x" tech="vite" />
        </TechLinkTargetsProvider>
      </SpriteLogosProvider>
    );

    expect(markup).toContain('href="/doc/x"');
    expect(markup).toContain('Vite guide');
    expect(markup).toContain('Text');
    expect(markup).toContain('#framework-logo-vite');
  });

  it('inlines a logo the navigation does not hold', () => {
    const markup = renderToStaticMarkup(
      <TechLinkTargetsProvider value={{}}>
        <TechLink href="/doc/y" title="Vue" tech="vue" />
      </TechLinkTargetsProvider>
    );

    expect(markup).toContain('Vue');
    expect(markup).not.toContain('#framework-logo');
  });
});
