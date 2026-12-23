import { describe, expect, it, vi } from 'bun:test';
import { registerSvelteLoader } from '../test/svelteLoader';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  editor: mockConfig.editor,
  internationalization: mockConfig.internationalization,
}));

registerSvelteLoader('client');

const { flushSync, mount, unmount } = await import('svelte');
const { default: ReactiveProvidersHarness } =
  await import('../test/fixtures/ReactiveProvidersHarness.svelte');

type TagProps = { children?: string[] };

/** A string component rendering `tagName` with a marker class. */
const markedTag =
  (tagName: string, className: string) =>
  ({ children = [] }: TagProps): string =>
    `<${tagName} class="${className}">${children.join('')}</${tagName}>`;

describe('provider props reactivity', () => {
  it('re-renders the content when the provider components change', async () => {
    const target = document.createElement('div');
    const harness = mount(ReactiveProvidersHarness, {
      target,
      props: {
        initialComponents: {
          h2: markedTag('h2', 'first'),
          strong: markedTag('strong', 'first'),
        },
      },
    });
    // The markdown output goes through `{#await}`
    await Promise.resolve();
    flushSync();

    expect(target.querySelector('h2')?.className).toBe('first');
    expect(target.querySelector('strong')?.className).toBe('first');

    harness.setComponents({
      h2: markedTag('h2', 'second'),
      strong: markedTag('strong', 'second'),
    });
    await Promise.resolve();
    flushSync();

    expect(target.querySelector('h2')?.className).toBe('second');
    expect(target.querySelector('strong')?.className).toBe('second');

    await unmount(harness);
  });
});
