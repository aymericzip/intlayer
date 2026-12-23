import { describe, expect, it, vi } from 'bun:test';
import { Injector, runInInjectionContext } from '@angular/core';

// The real module needs the JIT compiler: only its token is used here
vi.mock('@angular/platform-browser', () => ({
  DomSanitizer: class DomSanitizer {},
}));

import { DomSanitizer } from '@angular/platform-browser';
import { TRUSTED_RENDERER, type TrustedRenderer } from './trustedNode';
import { provideIntlayerHTMLComponents } from './trustedRender';
import { useTrustedHTML } from './useTrustedHTML';

type FakeSafeHtml = { trusted: string };

/** Builds the renderer with a sanitizer that tags what it trusts. */
const createRenderer = (
  providers: Parameters<typeof Injector.create>[0]['providers'] = []
) =>
  runInInjectionContext(
    Injector.create({
      providers: [
        {
          provide: DomSanitizer,
          useValue: {
            bypassSecurityTrustHtml: (html: string): FakeSafeHtml => ({
              trusted: html,
            }),
          },
        },
        ...providers,
      ],
    }),
    () => useTrustedHTML()
  );

/** A node as the plugins build it. */
const createNode = (
  source: () => string,
  revision: () => unknown = () => undefined
) => ({
  [TRUSTED_RENDERER]: {
    kind: 'html',
    source,
    revision,
  } satisfies TrustedRenderer,
});

describe('useTrustedHTML', () => {
  it('trusts an Intlayer node, rendered with the registered components', () => {
    const renderHTML = createRenderer([
      provideIntlayerHTMLComponents({
        Badge: ({ children }) => `<span class="badge">${children}</span>`,
      }),
    ]);

    expect(
      renderHTML(createNode(() => '<p id="a">New <Badge>beta</Badge></p>'))
    ).toEqual({ trusted: '<p id="a">New <span class="badge">beta</span></p>' });
  });

  it('leaves any other value to the Angular sanitizer', () => {
    const renderHTML = createRenderer();

    expect(renderHTML('<img src=x onerror="alert(1)">')).toBe(
      '<img src=x onerror="alert(1)">'
    );
    expect(renderHTML(undefined)).toBe('');
  });

  it('renders a node again only when its revision changes', () => {
    const renderHTML = createRenderer();
    let revision = 0;
    let source = '<b>one</b>';
    const node = createNode(
      () => source,
      () => revision
    );

    const firstOutput = renderHTML(node);
    source = '<b>two</b>';

    expect(renderHTML(node)).toBe(firstOutput);

    revision = 1;

    expect(renderHTML(node)).toEqual({ trusted: '<b>two</b>' });
  });
});
