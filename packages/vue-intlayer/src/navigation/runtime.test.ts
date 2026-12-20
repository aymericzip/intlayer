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

import { INTLAYER_SYMBOL } from '../client/installIntlayer';
import { localizeComponent, localizeHook } from './runtime';

const LocalizedLink = localizeComponent(RouterLink);
const useLocalizedRouter = localizeHook(useRouter);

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

describe('navigation runtime (Vue)', () => {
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

    locale.value = 'es';
    await nextTick();

    expect(getAnchor()?.getAttribute('href')).toBe('/es/about');

    app.unmount();
  });

  it('localizes router.push', async () => {
    let push: ((destination: string) => Promise<unknown>) | undefined;

    const { app, router } = await mountInRouter(
      defineComponent({
        setup: () => {
          const localizedRouter = useLocalizedRouter();

          push = (destination) => localizedRouter.push(destination);

          return () => h('p', 'Home');
        },
      })
    );

    await push?.('/about');

    expect(router.currentRoute.value.fullPath).toBe('/fr/about');

    app.unmount();
  });
});
