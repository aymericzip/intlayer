// @vitest-environment node

import { describe, expect, it, vi } from 'bun:test';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: true },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
  routing: { mode: 'prefix-no-default', storage: {} },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { useDictionary } from './useDictionary';

const cardDictionary = {
  key: 'card',
  content: { title: 'Fish & Chips' },
} as const;

describe('content read on the server with the editor enabled', () => {
  it('holds the editor selector in toHTML()', () => {
    const { title } = useDictionary(cardDictionary);

    expect(title.toHTML()).toContain('dictionary-key="card"');
    expect(title.toHTML()).toContain('>Fish &amp; Chips</intlayer-content');
  });

  it('keeps the text alone in string usages', () => {
    const { title } = useDictionary(cardDictionary);

    expect(String(title)).toBe('Fish & Chips');
    expect(title.value).toBe('Fish & Chips');
  });

  it('leaves the HTML as is when the editor is disabled', () => {
    mockConfig.editor.enabled = false;
    // Another dictionary: the content of the first one is cached
    const { title } = useDictionary({ ...cardDictionary, key: 'plain-card' });

    expect(title.toHTML()).toBe('Fish &amp; Chips');
    mockConfig.editor.enabled = true;
  });
});
