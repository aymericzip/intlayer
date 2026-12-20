import { describe, expect, it, vi } from 'bun:test';
import {
  createApp,
  defineComponent,
  h,
  nextTick,
  readonly,
  ref,
  type Component,
} from 'vue';
import {
  createMemoryHistory,
  createRouter,
  RouterLink,
  RouterView,
  useRouter,
} from 'vue-router';

// `prefix-no-default` keeps English unprefixed
const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr', 'es'] },
  routing: {
    mode: 'prefix-no-default',
    storage: { cookies: [], headers: [], localStorage: [], sessionStorage: [] },
  },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { INTLAYER_SYMBOL } from './installIntlayer';
import { localize } from './localize';

const LocalizedLink = localize(RouterLink);
const useLocalizedRouter = localize(useRouter);

const Page = defineComponent({ render: () => h('p', 'Page') });

/** Mounts `page` in a router, under a provider whose locale is the ref. */
const mountInRouter = async (page: Component) => {
  const locale = ref('fr');
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/:locale(fr|es)?', component: page },
      { path: '/:locale(fr|es)?/about', component: Page },
    ],
  });
  const container = document.createElement('div');
  const app = createApp(defineComponent({ render: () => h(RouterView) }));

  app.provide(INTLAYER_SYMBOL, { locale: readonly(locale) });
  app.use(router);
  await router.push('/fr');
  app.mount(container);
  await router.isReady();

  return { app, container, locale, router };
};

describe('localize (Vue)', () => {
  it('localizes RouterLink, following locale changes', async () => {
    const { app, container, locale } = await mountInRouter(
      defineComponent({
        render: () =>
          h(LocalizedLink, { to: '/about', class: 'link' }, () => 'About'),
      })
    );
    const getAnchor = () => container.querySelector('a');

    expect(getAnchor()?.getAttribute('href')).toBe('/fr/about');
    expect(getAnchor()?.className).toContain('link');
    expect(getAnchor()?.textContent).toBe('About');

    locale.value = 'es';
    await nextTick();

    expect(getAnchor()?.getAttribute('href')).toBe('/es/about');

    app.unmount();
  });

  it('localizes for the `locale` attribute, without passing it down', async () => {
    const { app, container } = await mountInRouter(
      defineComponent({
        render: () => h(LocalizedLink, { to: '/about', locale: 'en' }),
      })
    );
    const anchor = container.querySelector('a');

    expect(anchor?.getAttribute('href')).toBe('/about');
    expect(anchor?.hasAttribute('locale')).toBe(false);

    app.unmount();
  });

  it('localizes the object form of `to`', async () => {
    const { app, container } = await mountInRouter(
      defineComponent({
        render: () =>
          h(LocalizedLink, { to: { path: '/about', query: { tab: 'team' } } }),
      })
    );

    expect(container.querySelector('a')?.getAttribute('href')).toBe(
      '/fr/about?tab=team'
    );

    app.unmount();
  });

  it('localizes the router a composable returns', async () => {
    let push: (path: string) => Promise<unknown> = async () => undefined;
    const { app, router } = await mountInRouter(
      defineComponent({
        setup: () => {
          push = useLocalizedRouter().push;

          return () => h('p', 'Home');
        },
      })
    );

    await push('/about');

    expect(router.currentRoute.value.fullPath).toBe('/fr/about');

    app.unmount();
  });
});
