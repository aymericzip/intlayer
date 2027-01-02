import { afterEach, describe, expect, it, vi } from 'bun:test';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Suspense, use } from 'react';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  log: { mode: 'disabled' },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { storage: { cookies: [], localStorage: [], sessionStorage: [] } },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('./editor', () => ({
  ContentSelector: ({ children }: any) => children,
}));

vi.mock('./editor/useEditedContentRenderer', () => ({
  EditedContentRenderer: ({ children }: any) => children,
}));

const greetingDictionary = vi.hoisted(() => ({
  key: 'greeting',
  content: { title: { $t: { en: 'Hello', fr: 'Bonjour' } } },
}));

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => ({ greeting: greetingDictionary }),
}));

// Imported after mocks so that plugin modules pick up the mocked config.
import { getDictionaryAsync } from './getDictionaryAsync';
import { getIntlayer } from './getIntlayer';

type Greeting = { title: string };

/** Renders the title `use()` reads from `readGreeting`, called every render. */
const renderGreeting = async (
  readGreeting: () => PromiseLike<Greeting>
): Promise<void> => {
  const Title = () => <p>{use(readGreeting()).title}</p>;

  await act(async () => {
    render(
      <Suspense fallback="loading">
        <Title />
      </Suspense>
    );
  });
};

describe('use(getIntlayer())', () => {
  afterEach(cleanup);

  it.each([
    ['an explicit locale', 'fr', 'Bonjour'],
    ['no locale', undefined, 'Hello'],
  ])('reads the content with %s', async (_label, locale, title) => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const readGreeting = () =>
      getIntlayer(
        'greeting' as never,
        locale as never
      ) as unknown as PromiseLike<Greeting>;

    await renderGreeting(readGreeting);

    expect(screen.getByText(title)).toBeDefined();
    expect(Object.keys(await readGreeting())).toEqual(['title']);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('reads a per-locale chunk, as the build plugins rewrite it', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const loadFrench = vi.fn(async () => ({
      key: 'greeting',
      content: { title: 'Bonjour' },
    }));
    const loaders = { fr: loadFrench } as unknown as Parameters<
      typeof getDictionaryAsync
    >[0];

    await renderGreeting(
      () =>
        getDictionaryAsync(
          loaders,
          'greeting',
          'fr' as never
        ) as unknown as PromiseLike<Greeting>
    );

    expect(screen.getByText('Bonjour')).toBeDefined();
    expect(loadFrench).toHaveBeenCalledTimes(1);
    expect(consoleError).not.toHaveBeenCalled();
  });
});
