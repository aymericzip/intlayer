import { describe, expect, it, vi } from 'bun:test';
import { render } from 'preact';
import { act } from 'preact/test-utils';

const mockConfig = vi.hoisted(() => ({
  analytics: { enabled: false },
  auth: {},
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: {
    mode: 'prefix-no-default',
    storage: { cookies: [], localStorage: [], sessionStorage: [] },
  },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

// Exposes the variant each read resolves
vi.mock('../getDictionary', () => ({
  getDictionary: (_dictionary: unknown, argument?: { variant?: string }) => ({
    variant: typeof argument === 'object' ? argument.variant : undefined,
  }),
}));

import { useDictionary } from './useDictionary';

const heroDictionary = { key: 'hero', content: {} };

const FunctionSelector = ({ variant }: { variant: string }) => {
  const content = useDictionary(heroDictionary as never, () => ({
    variant,
  })) as unknown as { variant: string };

  return <p>{content.variant}</p>;
};

const ObjectSelector = () => {
  const content = useDictionary(
    heroDictionary as never,
    {
      variant: 'holiday',
    } as never
  ) as unknown as { variant: string };

  return <p>{content.variant}</p>;
};

describe('reactive selector (Preact)', () => {
  it('calls a function selector on each render', async () => {
    const container = document.createElement('div');

    await act(() => render(<FunctionSelector variant="default" />, container));

    expect(container.textContent).toBe('default');

    await act(() => render(<FunctionSelector variant="promo" />, container));

    expect(container.textContent).toBe('promo');
  });

  it('keeps reading a plain selector object', async () => {
    const container = document.createElement('div');

    await act(() => render(<ObjectSelector />, container));

    expect(container.textContent).toBe('holiday');
  });
});
