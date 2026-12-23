import i18next from '@intlayer/i18next';
import type { JSX } from '@solidjs/web';
import { useIntlayer } from 'solid-intlayer';
import { renderHTML } from 'solid-intlayer/html';
import { type Component } from 'solid-js';
import { DemoRow } from '../../components/ui/DemoRow';
import { useI18nextLanguage } from './useI18nextLanguage';

/** `<bold>` of the messages, rendered as `<strong>`. */
const Bold: Component<{ children?: JSX.Element }> = (props) => (
  <strong class="font-semibold">{props.children}</strong>
);

/**
 * i18next code, unchanged: `getFixedT()` and `t()`. The namespace is the key
 * of the dictionary, and `lng` the Intlayer locale, so the language switch
 * of the page renders every row again.
 */
export const I18nextDemo: Component<{ count: number }> = (props) => {
  // Read in the JSX, not destructured: a locale switch updates the labels
  const content = useIntlayer('compat-card');
  const lng = useI18nextLanguage();
  const t = i18next.getFixedT(null, 'compat-demo-i18next');

  return (
    <div>
      <DemoRow
        api={content.rows.interpolation}
        call="t('greeting', { name: 'Ada', lng })"
      >
        {t('greeting', { name: 'Ada', lng: lng() })}
      </DemoRow>
      <DemoRow api={content.rows.plural} call="t('clicks', { count, lng })">
        {t('clicks', { count: props.count, lng: lng() })}
      </DemoRow>
      <DemoRow
        api={content.rows.nesting}
        call="t('summary', { name: 'Ada', count, lng })"
      >
        {t('summary', { name: 'Ada', count: props.count, lng: lng() })}
      </DemoRow>
      <DemoRow
        api={content.rows.richText}
        call={
          "renderHTML(t('rich', { lng }), {\n  components: { bold: Bold },\n})"
        }
      >
        {renderHTML(t('rich', { lng: lng() }), { components: { bold: Bold } })}
      </DemoRow>
    </div>
  );
};
