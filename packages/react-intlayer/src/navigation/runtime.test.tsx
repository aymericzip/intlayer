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
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import { createRef, type ReactNode } from 'react';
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
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr', 'es'] },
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
import { localize } from '../client/localize';
import {
  createRoutePatternLocalizer,
  localizeComponent,
  localizeFunction,
  localizeHook,
} from './runtime';

type LooseComponent = (props: Record<string, unknown>) => ReactNode;

const getHref = (text: string) => screen.getByText(text).getAttribute('href');

describe('navigation runtime with React Router', () => {
  const Link = localizeComponent(ReactRouterLink);
  const NavLink = localizeComponent(ReactRouterNavLink);
  const useNavigate = localizeHook(useReactRouterNavigate);

  const CurrentPath = () => <output>{useLocation().pathname}</output>;

  const NavigateButton = () => {
    const navigate = useNavigate();

    return (
      <button onClick={() => navigate('/about')} type="button">
        Go
      </button>
    );
  };

  const renderInRouter = (page: ReactNode) => {
    const Wrapper = createLocaleWrapper('fr');

    render(
      <Wrapper>
        <MemoryRouter initialEntries={['/fr']}>
          <Routes>
            <Route element={page} path="/:locale?" />
            <Route element={<CurrentPath />} path="/:locale?/about" />
          </Routes>
        </MemoryRouter>
      </Wrapper>
    );
  };

  it('localizes Link and NavLink', () => {
    renderInRouter(
      <>
        <Link to="/about">About</Link>
        <NavLink to="/about">Nav</NavLink>
        <Link to="https://github.com">External</Link>
      </>
    );

    expect(getHref('About')).toBe('/fr/about');
    expect(getHref('Nav')).toBe('/fr/about');
    expect(getHref('External')).toBe('https://github.com');
  });

  it('localizes for the `locale` prop', () => {
    const LooseLink = Link as unknown as LooseComponent;

    renderInRouter(
      <LooseLink locale="es" to="/about">
        Spanish
      </LooseLink>
    );

    expect(getHref('Spanish')).toBe('/es/about');
  });

  it('navigates with the localized useNavigate', () => {
    renderInRouter(<NavigateButton />);

    act(() => {
      fireEvent.click(screen.getByText('Go'));
    });

    expect(screen.getByRole('status').textContent).toBe('/fr/about');
  });

  it('forwards refs', () => {
    const ref = createRef<HTMLAnchorElement>();

    renderInRouter(
      <Link ref={ref} to="/about">
        About
      </Link>
    );

    expect(ref.current?.tagName).toBe('A');
  });

  it('is localized once when given to localize()', () => {
    const SwitcherLink = localize(Link) as unknown as LooseComponent;

    renderInRouter(
      <SwitcherLink locale="es" to="/about">
        Switch
      </SwitcherLink>
    );

    expect(getHref('Switch')).toBe('/es/about');
  });
});

describe('navigation runtime with TanStack Router', () => {
  const localizer = createRoutePatternLocalizer({ prefix: '{-$locale}' });
  const Link = localizeComponent(
    TanStackLink,
    localizer
  ) as unknown as LooseComponent;
  const useNavigate = localizeHook(useTanStackNavigate, localizer);

  const NavigateButton = () => {
    const navigate = useNavigate() as (options: object) => Promise<void>;

    return (
      <button onClick={() => navigate({ to: '/about' })} type="button">
        Go
      </button>
    );
  };

  const renderInRouter = async (page: ReactNode) => {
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
      history: createMemoryHistory({ initialEntries: ['/fr'] }),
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

  it('localizes paths and route patterns', async () => {
    await renderInRouter(
      <>
        <Link to="/about">About</Link>
        <Link to="/{-$locale}/about">Pattern</Link>
        <Link locale="en" to="/about">
          English
        </Link>
      </>
    );

    expect(getHref('About')).toBe('/fr/about');
    expect(getHref('Pattern')).toBe('/fr/about');
    expect(getHref('English')).toBe('/about');
  });

  it('navigates with the localized useNavigate', async () => {
    const router = await renderInRouter(<NavigateButton />);

    await act(async () => {
      fireEvent.click(screen.getByText('Go'));
    });

    expect(router.state.location.pathname).toBe('/fr/about');
  });
});

describe('navigation runtime hooks returning objects', () => {
  it('localizes the navigation methods, with a stable identity', () => {
    const router = { push: vi.fn(), back: vi.fn() };
    const useRouter = localizeHook(() => router);

    const { result, rerender } = renderHook(() => useRouter(), {
      wrapper: createLocaleWrapper('fr'),
    });
    const firstRouter = result.current;

    rerender();
    result.current.push('/about');
    result.current.back();

    expect(result.current).toBe(firstRouter);
    expect(router.push).toHaveBeenCalledWith('/fr/about');
    expect(router.back).toHaveBeenCalledWith();
  });
});

describe('localizeFunction', () => {
  it('localizes for the stored locale, outside render', () => {
    const goto = vi.fn();

    localizeFunction(goto)('/about');

    expect(goto).toHaveBeenCalledWith('/about');
  });
});
