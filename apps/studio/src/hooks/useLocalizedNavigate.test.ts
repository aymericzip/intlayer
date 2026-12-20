import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { LOCALE_ROUTE } from '#components/Link/Link';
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

  it('prefixes paths with LOCALE_ROUTE', () => {
    useLocalizedNavigate()({ to: '/projects' });

    expect(mockNavigate).toHaveBeenCalledWith({
      to: `/${LOCALE_ROUTE}/projects`,
      params: { locale: undefined },
    });
  });

  it('navigates to the root LOCALE_ROUTE for /', () => {
    useLocalizedNavigate()({ to: '/' });

    expect(mockNavigate).toHaveBeenCalledWith({
      to: `/${LOCALE_ROUTE}`,
      params: { locale: undefined },
    });
  });

  it('replaces the locale a path already carries', () => {
    currentLocale = 'fr';
    // A redirect URL: a computed string, not a route literal
    const redirectUrl: string = '/es/projects';

    useLocalizedNavigate()({ to: redirectUrl });

    expect(mockNavigate).toHaveBeenCalledWith({
      to: `/${LOCALE_ROUTE}/projects`,
      params: { locale: 'fr' },
    });
  });

  it('keeps paths already holding LOCALE_ROUTE', () => {
    currentLocale = 'fr';
    useLocalizedNavigate()({ to: `/${LOCALE_ROUTE}/projects` });

    expect(mockNavigate).toHaveBeenCalledWith({
      to: `/${LOCALE_ROUTE}/projects`,
      params: { locale: 'fr' },
    });
  });

  it('preserves existing params and options', () => {
    currentLocale = 'fr';
    useLocalizedNavigate()({
      to: '/projects',
      search: { page: 2 },
      replace: true,
      params: { customId: '123' },
    });

    expect(mockNavigate).toHaveBeenCalledWith({
      to: `/${LOCALE_ROUTE}/projects`,
      params: { locale: 'fr', customId: '123' },
      search: { page: 2 },
      replace: true,
    });
  });

  it('keeps relative destinations unlocalized', () => {
    currentLocale = 'fr';
    useLocalizedNavigate()({ to: '..', replace: true });

    expect(mockNavigate).toHaveBeenCalledWith({ to: '..', replace: true });
  });

  it('keeps reducer-form params and applies the locale over them', () => {
    currentLocale = 'fr';
    useLocalizedNavigate()({
      to: '/projects',
      params: (previous: Record<string, unknown>) => ({
        ...previous,
        projectId: '42',
      }),
    });

    const { params } = mockNavigate.mock.calls[0][0];

    expect(typeof params).toBe('function');
    expect(params({ organizationId: '7' })).toEqual({
      locale: 'fr',
      organizationId: '7',
      projectId: '42',
    });
  });
});
