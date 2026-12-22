import { afterEach, describe, expect, it, spyOn, vi } from 'bun:test';
import {
  type Component,
  createApp,
  defineComponent,
  h,
  type VNodeChild,
} from 'vue';
import type { IntlayerHTMLPluginOptions } from './installIntlayerHTML';
import type { HTMLComponents } from './types';

const content =
  '<h3>Title</h3><p>Hello <Badge>beta</Badge><strong>Edit</strong> HTML.<br/></p>';

/** Registered as a Vue component, its children read from the default slot. */
const Badge = defineComponent({
  setup:
    (_props, { slots }) =>
    () =>
      h('span', { class: 'badge' }, slots.default?.()),
});

const pluginComponents = {
  Badge: Badge as unknown as HTMLComponents<'permissive', {}>[string],
};

/**
 * `createIntlayerHTMLClient` memoises a module-level singleton, so each test
 * loads a fresh module registry.
 */
const loadHTMLModules = async () => {
  vi.resetModules();

  const pluginModule = await import('./installIntlayerHTML');
  const rendererModule = await import('./HTMLRenderer');

  return { ...pluginModule, ...rendererModule };
};

/**
 * Mounts `rootComponent` and returns its HTML with the Vue warnings logged.
 */
const mountAndRead = (
  rootComponent: Component,
  install?: (app: ReturnType<typeof createApp>) => void
) => {
  const warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
  const container = document.createElement('div');
  document.body.appendChild(container);

  const app = createApp(rootComponent);
  install?.(app);
  app.mount(container);

  const html = container.innerHTML;
  const warnings = warnSpy.mock.calls.map((call) => String(call[0]));

  app.unmount();
  container.remove();

  return { html, warnings };
};

describe('HTMLRenderer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders standard tags without the plugin, without warnings', async () => {
    const { HTMLRenderer } = await loadHTMLModules();

    const { html, warnings } = mountAndRead({
      render: () => h(HTMLRenderer, { content }),
    });

    expect(html).toBe(
      '<h3>Title</h3><p>Hello beta<strong>Edit</strong> HTML.<br></p>'
    );
    expect(warnings).toEqual([]);
  });

  it('renders plugin components and standard tags together', async () => {
    const { HTMLRenderer, intlayerHTML } = await loadHTMLModules();
    const pluginOptions: IntlayerHTMLPluginOptions = {
      components: pluginComponents,
    };

    const { html, warnings } = mountAndRead(
      { render: () => h(HTMLRenderer, { content }) },
      (app) => app.use(intlayerHTML, pluginOptions)
    );

    expect(html).toBe(
      '<h3>Title</h3><p>Hello <span class="badge">beta</span><strong>Edit</strong> HTML.<br></p>'
    );
    expect(warnings).toEqual([]);
  });

  it('lets call-site components override plugin components', async () => {
    const { useHTMLRenderer, intlayerHTML } = await loadHTMLModules();
    const pluginOptions: IntlayerHTMLPluginOptions = {
      components: pluginComponents,
    };

    const { html, warnings } = mountAndRead(
      {
        setup: () => {
          const render = useHTMLRenderer({
            components: {
              strong: (_props, { slots }) =>
                h('b', { class: 'strong' }, slots.default?.()),
            },
          });

          return () => render(content) as VNodeChild;
        },
      },
      (app) => app.use(intlayerHTML, pluginOptions)
    );

    expect(html).toBe(
      '<h3>Title</h3><p>Hello <span class="badge">beta</span><b class="strong">Edit</b> HTML.<br></p>'
    );
    expect(warnings).toEqual([]);
  });

  it('returns a default provider when the plugin is not installed', async () => {
    const { useHTML } = await loadHTMLModules();
    let renderedHTML: VNodeChild;

    const { html, warnings } = mountAndRead({
      setup: () => {
        const { renderHTML } = useHTML();
        renderedHTML = renderHTML('<em>text</em>');

        return () => renderedHTML;
      },
    });

    expect(html).toBe('<em>text</em>');
    expect(warnings).toEqual([]);
  });
});
