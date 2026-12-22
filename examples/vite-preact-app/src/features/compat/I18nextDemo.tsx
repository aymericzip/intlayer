import i18next from '@intlayer/i18next';
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { renderHTML } from 'preact-intlayer/html';
import { DemoRow } from '../../components/ui/DemoRow';
import { useI18nextLanguage } from './useI18nextLanguage';

/** `<bold>` of the messages, rendered as `<strong>`. */
const Bold: FunctionComponent<{ children?: ComponentChildren }> = ({
  children,
}) => <strong className="font-semibold">{children}</strong>;

/**
 * i18next code, unchanged: `getFixedT()` and `t()`. The namespace is the key
 * of the dictionary, and `lng` the Intlayer locale, so the language switch
 * of the page renders every row again.
 */
export const I18nextDemo: FunctionComponent<{ count: number }> = ({
  count,
}) => {
  const { rows } = useIntlayer('compat-card');
  const lng = useI18nextLanguage();
  const t = i18next.getFixedT(null, 'compat-demo-i18next');

  return (
    <div>
      <DemoRow
        api={rows.interpolation}
        call="t('greeting', { name: 'Ada', lng })"
      >
        {t('greeting', { name: 'Ada', lng })}
      </DemoRow>
      <DemoRow api={rows.plural} call="t('clicks', { count, lng })">
        {t('clicks', { count, lng })}
      </DemoRow>
      <DemoRow
        api={rows.nesting}
        call="t('summary', { name: 'Ada', count, lng })"
      >
        {t('summary', { name: 'Ada', count, lng })}
      </DemoRow>
      <DemoRow
        api={rows.richText}
        call={
          "renderHTML(t('rich', { lng }), {\n  components: { bold: Bold },\n})"
        }
      >
        {renderHTML(t('rich', { lng }), { components: { bold: Bold } })}
      </DemoRow>
    </div>
  );
};
