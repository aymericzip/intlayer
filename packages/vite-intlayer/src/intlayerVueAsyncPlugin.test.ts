import { describe, expect, it } from 'bun:test';
import { getAwaitedVueDictionaryKeys } from './intlayerVueAsyncPlugin';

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
