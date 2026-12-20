// @vitest-environment node

import { describe, expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, ThemeScript } from './ThemeProvider';

describe('ThemeProvider server rendering', () => {
  test('inlines the bootstrap with the storage key it was given', () => {
    const markup = renderToStaticMarkup(
      <ThemeProvider storageKey="intlayer-theme">
        <div />
      </ThemeProvider>
    );

    expect(markup).toContain('<script');
    expect(markup).toContain('"intlayer-theme"');
    expect(markup).toContain('"data-theme"');
  });

  test('carries the CSP nonce, so the bootstrap survives script-src', () => {
    const markup = renderToStaticMarkup(
      <ThemeProvider nonce="test-nonce">
        <div />
      </ThemeProvider>
    );

    expect(markup).toContain('nonce="test-nonce"');
  });

  test('emits no nonce attribute when none is given', () => {
    const markup = renderToStaticMarkup(
      <ThemeProvider>
        <div />
      </ThemeProvider>
    );

    expect(markup).not.toContain('nonce=');
  });

  test('emits a single inline bootstrap when the document owns it', () => {
    const markup = renderToStaticMarkup(
      <html lang="en">
        <head>
          <ThemeScript />
        </head>
        <body>
          <ThemeProvider hasBootstrapScript={false}>
            <main>Article</main>
          </ThemeProvider>
        </body>
      </html>
    );

    expect(markup.match(/<script\b/g)).toHaveLength(1);
    expect(markup).toContain('<head><script>');
    expect(markup).toContain('</script></head><body><main>Article</main>');
  });
});

describe('ThemeScript server rendering', () => {
  test('renders an executable bootstrap with its storage key and nonce', () => {
    const markup = renderToStaticMarkup(
      <ThemeScript storageKey="intlayer-theme" nonce="test-nonce" />
    );

    expect(markup).toMatch(/^<script nonce="test-nonce">/);
    expect(markup).not.toContain('type=');
    expect(markup).toContain('"intlayer-theme"');
  });

  test('defaults the storage key to `theme`', () => {
    const markup = renderToStaticMarkup(<ThemeScript />);

    expect(markup).toContain('("theme","data-theme"');
  });
});
