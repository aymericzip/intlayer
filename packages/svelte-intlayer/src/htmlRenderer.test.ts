import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { html } from '@intlayer/core/transpiler';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: true },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  editor: mockConfig.editor,
  internationalization: mockConfig.internationalization,
}));

/** Stand-ins for the Svelte components, compared by identity. */
const mockComponents = vi.hoisted(() => ({
  HTMLRenderer: () => null,
  HTMLWithSelector: () => null,
}));

vi.mock('./html/HTMLWithSelector.svelte', () => ({
  default: mockComponents.HTMLWithSelector,
}));
vi.mock('./html/index', () => ({
  HTMLRenderer: mockComponents.HTMLRenderer,
}));

const capturedComponents: unknown[] = vi.hoisted(() => []);

vi.mock('./renderIntlayerNode', () => ({
  renderIntlayerNode: (args: { component: unknown }) => {
    capturedComponents.push(args.component);

    return () => undefined;
  },
}));

/** Runs the html plugin once and returns the component it picked. */
const resolveHTMLComponent = async (): Promise<unknown> => {
  const { htmlPlugin } = await import('./plugins');

  htmlPlugin.transform!(
    html('<p>Hello <strong>world</strong></p>'),
    { dictionaryKey: 'html-renderer', keyPath: [] } as never,
    (() => undefined) as never
  );

  return capturedComponents.at(-1);
};

describe('html plugin renderer', () => {
  beforeEach(() => {
    vi.resetModules();
    capturedComponents.length = 0;
  });

  // The server and the hydrating client must pick the same component on their
  // first render, with no module load in between
  it('picks the editor selector on the first synchronous read', async () => {
    mockConfig.editor.enabled = true;

    expect(await resolveHTMLComponent()).toBe(mockComponents.HTMLWithSelector);
  });

  it('picks the plain renderer when the editor is disabled', async () => {
    mockConfig.editor.enabled = false;

    expect(await resolveHTMLComponent()).toBe(mockComponents.HTMLRenderer);
  });
});
