import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { useLocalizedNavigate } from './useLocalizedNavigate';

const mockNavigate = vi.fn();
let currentLocale = 'en';

vi.mock('@tanstack/react-router', () => ({
  Link: () => null,
  useNavigate: () => mockNavigate,
}));

vi.mock('react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react')>()),
  useMemo: <T>(factory: () => T) => factory(),
}));

vi.mock('react-intlayer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-intlayer')>()),
  useLocale: () => ({ locale: currentLocale }),
}));

describe('useLocalizedNavigate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentLocale = 'en';
  });

  it('keeps paths of the default locale unprefixed', () => {
    useLocalizedNavigate()({ to: '/doc/concept/cli' });

    expect(mockNavigate).toHaveBeenCalledWith({ to: '/doc/concept/cli' });
  });

  it('localizes paths for the current locale', () => {
    currentLocale = 'fr';
    useLocalizedNavigate()({ to: '/doc/concept/cli' });

    expect(mockNavigate).toHaveBeenCalledWith({ to: '/fr/doc/concept/cli' });
  });

  it('applies the rewrite slugs of the locale', () => {
    currentLocale = 'fr';
    useLocalizedNavigate()({ to: '/doc/releases/v8' });

    expect(mockNavigate).toHaveBeenCalledWith({ to: '/fr/doc/sorties/v8' });
  });

  it('sets the locale param of LOCALE_ROUTE patterns', () => {
    currentLocale = 'es';
    useLocalizedNavigate()({ to: '/{-$locale}/demo' });

    expect(mockNavigate).toHaveBeenCalledWith({
      to: '/{-$locale}/demo',
      params: { locale: 'es' },
    });
  });

  it('replaces the locale a path already carries', () => {
    currentLocale = 'es';
    useLocalizedNavigate()({ to: '/fr/doc/concept/cli' });

    expect(mockNavigate).toHaveBeenCalledWith({ to: '/es/doc/concept/cli' });
  });

  it('preserves search and extra options', () => {
    currentLocale = 'de';
    useLocalizedNavigate()({
      to: '/i18n-seo-scanner',
      search: { url: 'https://example.com' },
      replace: true,
    });

    expect(mockNavigate).toHaveBeenCalledWith({
      to: '/de/i18n-seo-scanner',
      search: { url: 'https://example.com' },
      replace: true,
    });
  });

  it('keeps relative destinations unlocalized', () => {
    currentLocale = 'fr';
    const navigate = useLocalizedNavigate();
    navigate({ to: '..' });
    navigate({ to: '.', replace: true });

    expect(mockNavigate).toHaveBeenNthCalledWith(1, { to: '..' });
    expect(mockNavigate).toHaveBeenNthCalledWith(2, {
      to: '.',
      replace: true,
    });
  });
});
