// @vitest-environment jsdom
import { expect, it, onTestFinished } from 'bun:test';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { waitFor } from '@testing-library/dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { LocaleSwitcher } from './LocaleSwitcher';

it('keeps the search params of the page in the other locales', async () => {
  const rootRoute = createRootRoute();
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      createRoute({
        getParentRoute: () => rootRoute,
        path: '/{-$locale}/auth/cli-login',
        component: () => (
          <IntlayerProvider locale="es">
            <LocaleSwitcher />
          </IntlayerProvider>
        ),
      }),
    ]),
    history: createMemoryHistory({
      initialEntries: ['/es/auth/cli-login?port=64004&state=744xrc'],
    }),
  });
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  root.render(<RouterProvider router={router as never} />);

  await waitFor(() => {
    const frenchLink = [...container.querySelectorAll('a')].find((link) =>
      link.getAttribute('href')?.startsWith('/fr/')
    );
    expect(frenchLink?.getAttribute('href')).toBe(
      '/fr/auth/cli-login?port=64004&state=744xrc'
    );
  });
});
