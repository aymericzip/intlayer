import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Plugin } from 'vite';
import {
  getAwaitedVueDictionaryKeys,
  intlayerVueAsyncPlugin,
} from './intlayerVueAsyncPlugin';

/** Runs the plugin on the source of `/app/Hero.vue`. */
const transformVueSource = (code: string): string => {
  const plugin = intlayerVueAsyncPlugin(
    { build: {}, dictionary: { importMode: 'dynamic' } } as IntlayerConfig,
    () => new Set(['/app/Hero.vue'])
  ) as Plugin;
  const { handler } = plugin.transform as unknown as {
    handler: (code: string, id: string) => { code: string } | null;
  };

  return handler(code, '/app/Hero.vue')?.code ?? code;
};

describe('intlayerVueAsyncPlugin', () => {
  it('awaits the useIntlayer calls', () => {
    expect(transformVueSource("const content = useIntlayer('hero');")).toBe(
      "const content = await useIntlayer('hero');"
    );
  });

  it('leaves a call that is already awaited', () => {
    const code = [
      "const content = await useIntlayer('hero');",
      "const footer = await  useIntlayer('footer');",
      "const header = await\n  useIntlayer('header');",
    ].join('\n');

    expect(transformVueSource(code)).toBe(code);
  });
});

describe('getAwaitedVueDictionaryKeys', () => {
  it('lists the keys of the calls the plugin awaits', () => {
    const code = [
      '<script setup lang="ts">',
      "const { title } = useIntlayer('hero');",
      'const content = useIntlayer("about-page");',
      'onMounted(() => { useIntlayer(`footer`); });',
      '</script>',
    ].join('\n');

    expect(getAwaitedVueDictionaryKeys(code)).toEqual([
      'hero',
      'about-page',
      'footer',
    ]);
  });

  it('ignores a call whose key is not a string literal', () => {
    expect(getAwaitedVueDictionaryKeys('const c = useIntlayer(key);')).toEqual(
      []
    );
  });
});
