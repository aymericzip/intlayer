import { describe, expect, it, vi } from 'bun:test';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  Link as TanStackLink,
  useNavigate as useTanStackNavigate,
} from '@tanstack/react-router';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
  MemoryRouter,
  NavLink as ReactRouterNavLink,
  Link as ReactRouterLink,
  Route,
  Routes,
  useLocation,
  useNavigate as useReactRouterNavigate,
} from 'react-router';

// The default routing mode, `prefix-no-default`, keeps English unprefixed
const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('@intlayer/config/built', async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();

  return {
    ...original,
    ...mockConfig,
    default: { ...original, ...mockConfig },
  };
});

import { createLocaleWrapper } from '../../test/localizedRouting';
import { localize } from './localize';

const getHref = (text: string) => screen.getByText(text).getAttribute('href');

describe('localize with TanStack Router', () => {
  // Code-based routes: destinations are not checked against a route tree
  const Link = localize(TanStackLink) as unknown as (
    props: Record<string, unknown>
  ) => ReactNode;
  const useNavigate = localize(useTanStackNavigate);

  const NavigateButton = () => {
    const navigate = useNavigate() as (options: object) => Promise<void>;

    return (
      <button onClick={() => navigate({ to: '/about' })} type="button">
        Go
      </button>
    );
  };

  const renderInRouter = async (page: ReactNode, initialPath = '/fr') => {
    const rootRoute = createRootRoute({ component: () => <Outlet /> });
    const localeRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '{-$locale}',
    });
    const indexRoute = createRoute({
      getParentRoute: () => localeRoute,
      path: '/',
      component: () => page,
    });
    const aboutRoute = createRoute({
      getParentRoute: () => localeRoute,
      path: 'about',
      component: () => <p>About page</p>,
    });

    const router = createRouter({
      routeTree: rootRoute.addChildren([
        localeRoute.addChildren([indexRoute, aboutRoute]),
      ]),
      history: createMemoryHistory({ initialEntries: [initialPath] }),
    });

    const Wrapper = createLocaleWrapper('fr');

    await act(async () => {
      render(
        <Wrapper>
          <RouterProvider router={router} />
        </Wrapper>
      );
      await router.load();
    });

    return router;
  };

  it('localizes a plain path', async () => {
    await renderInRouter(<Link to="/about">About</Link>);

    expect(getHref('About')).toBe('/fr/about');
  });

  it('sets the locale param of a route pattern', async () => {
    await renderInRouter(<Link to="/{-$locale}/about">About</Link>);

    expect(getHref('About')).toBe('/fr/about');
  });

  it('localizes for the `locale` prop', async () => {
    await renderInRouter(
      <>
        <Link locale="en" to="/about">
          English
        </Link>
        <Link locale="en" to="/{-$locale}/about">
          Pattern
        </Link>
      </>
    );

    expect(getHref('English')).toBe('/about');
    expect(getHref('Pattern')).toBe('/about');
  });

  it('navigates on click', async () => {
    const router = await renderInRouter(<Link to="/about">About</Link>);

    await act(async () => {
      fireEvent.click(screen.getByText('About'));
    });

    expect(router.state.location.pathname).toBe('/fr/about');
    expect(await screen.findByText('About page')).toBeTruthy();
  });

  it('navigates with the localized useNavigate', async () => {
    const router = await renderInRouter(<NavigateButton />);

    await act(async () => {
      fireEvent.click(screen.getByText('Go'));
    });

    expect(router.state.location.pathname).toBe('/fr/about');
  });

  it('prepends a route `prefix` to paths written without it', async () => {
    const PrefixedLink = localize(TanStackLink, {
      prefix: '{-$locale}',
    }) as unknown as (props: Record<string, unknown>) => ReactNode;

    const router = await renderInRouter(
      <>
        <PrefixedLink to="/about">About</PrefixedLink>
        <PrefixedLink locale="en" to="/">
          Home
        </PrefixedLink>
      </>
    );

    expect(getHref('About')).toBe('/fr/about');
    expect(getHref('Home')).toBe('/');

    await act(async () => {
      fireEvent.click(screen.getByText('About'));
    });

    expect(router.state.location.pathname).toBe('/fr/about');
    expect(await screen.findByText('About page')).toBeTruthy();
  });
});

describe('localize with React Router', () => {
  const Link = localize(ReactRouterLink);
  const NavLink = localize(ReactRouterNavLink);
  const useNavigate = localize(useReactRouterNavigate);

  const CurrentPath = () => <output>{useLocation().pathname}</output>;

  const NavigateButton = () => {
    const navigate = useNavigate();

    return (
      <button onClick={() => navigate('/about')} type="button">
        Go
      </button>
    );
  };

  const renderInRouter = (page: ReactNode, initialPath = '/fr') => {
    const Wrapper = createLocaleWrapper('fr');

    render(
      <Wrapper>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route element={page} path="/:locale?" />
            <Route element={<p>About page</p>} path="/:locale?/about" />
          </Routes>
          <CurrentPath />
        </MemoryRouter>
      </Wrapper>
    );
  };

  it('localizes Link and NavLink', () => {
    renderInRouter(
      <>
        <Link to="/about">About</Link>
        <NavLink to="/about">Nav</NavLink>
        <Link to={{ pathname: '/about', search: '?tab=team' }}>Team</Link>
      </>
    );

    expect(getHref('About')).toBe('/fr/about');
    expect(getHref('Nav')).toBe('/fr/about');
    expect(getHref('Team')).toBe('/fr/about?tab=team');
  });

  it('localizes for the `locale` prop', () => {
    renderInRouter(
      <Link locale="en" to="/about">
        English
      </Link>
    );

    expect(getHref('English')).toBe('/about');
  });

  it('navigates with the localized useNavigate', () => {
    renderInRouter(<NavigateButton />);

    act(() => {
      fireEvent.click(screen.getByText('Go'));
    });

    expect(screen.getByRole('status').textContent).toBe('/fr/about');
  });
});
