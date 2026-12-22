import { describe, expect, it, vi } from 'bun:test';

const mockConfig = vi.hoisted(() => ({
  // Enabled in the config, but outside the editor frame (server, top window)
  editor: { enabled: true },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { getDictionary } from './getDictionary';

describe('vanilla text node outside the editor frame', () => {
  it('coerces to its text and escapes it in toHTML()', () => {
    const { title } = getDictionary(
      { key: 'text-node', content: { title: 'Fish & <Chips>' } } as any,
      'en'
    ) as any;

    expect(String(title)).toBe('Fish & <Chips>');
    expect(title.toHTML()).toBe('Fish &amp; &lt;Chips&gt;');
  });
});
