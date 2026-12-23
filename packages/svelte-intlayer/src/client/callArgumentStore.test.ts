import { describe, expect, it, vi } from 'bun:test';
import { registerSvelteLoader } from '../../test/svelteLoader';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { storage: { cookies: [], localStorage: [], sessionStorage: [] } },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  editor: mockConfig.editor,
  internationalization: mockConfig.internationalization,
  routing: mockConfig.routing,
}));

// Exposes the variant each read resolves, instead of interpreting content
vi.mock('../getDictionary', () => ({
  getDictionary: (
    _dictionary: unknown,
    argument?: { variant?: string } | string
  ) => ({
    label: typeof argument === 'object' ? (argument.variant ?? '') : '',
  }),
}));

registerSvelteLoader('client');

const { flushSync, mount, unmount } = await import('svelte');
const { default: CallArgumentHarness } =
  await import('../../test/fixtures/CallArgumentHarness.svelte');

const readText = (target: HTMLElement, id: string): string | undefined =>
  target.querySelector(`#${id}`)?.textContent ?? undefined;

describe('function locale-or-selector argument', () => {
  it('follows the $state read by the function, and keeps plain objects', async () => {
    const target = document.createElement('div');
    const harness = mount(CallArgumentHarness, {
      target,
      props: { dictionary: { key: 'hero', content: {} } },
    });
    flushSync();

    expect(readText(target, 'function')).toBe('default');
    expect(readText(target, 'state')).toBe('default');
    expect(readText(target, 'object')).toBe('promo');

    harness.setVariant('holiday');
    flushSync();

    expect(readText(target, 'function')).toBe('holiday');
    expect(readText(target, 'state')).toBe('default');

    harness.setStateVariant('promo');
    flushSync();

    expect(readText(target, 'state')).toBe('promo');
    expect(readText(target, 'object')).toBe('promo');

    await unmount(harness);
  });
});
