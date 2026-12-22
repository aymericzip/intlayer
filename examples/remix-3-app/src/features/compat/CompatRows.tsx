import { useIntlayer, useLocale } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { DemoRow } from '../../components/ui/DemoRow';
import i18next, { COMPAT_NAMESPACE } from './i18n';
import { splitTaggedText } from './richText';

/**
 * i18next code, unchanged: `getFixedT()` and `t()`, with the i18next message
 * syntax. Rendered by the `/demos/compat` route, inside the frame of the card.
 * Requests run at the same time, so each one fixes `t()` to its own locale
 * instead of switching the shared instance with `changeLanguage`.
 */
export const CompatRows = (handle: Handle<{ count: number }>) => () => {
  const { rows } = useIntlayer('compat-card');
  const { count } = handle.props;
  const t = i18next.getFixedT(useLocale().locale, COMPAT_NAMESPACE);

  return (
    <div>
      <DemoRow api={rows.interpolation} call="t('greeting', { name: 'Ada' })">
        {t('greeting', { name: 'Ada' })}
      </DemoRow>
      <DemoRow api={rows.plural} call="t('clicks', { count })">
        {t('clicks', { count })}
      </DemoRow>
      <DemoRow api={rows.nesting} call="t('poweredBy') // '… $t(brand)'">
        {t('poweredBy')}
      </DemoRow>
      <DemoRow
        api={rows.richText}
        call="t('rich') // '… <bold>Intlayer</bold> …'"
      >
        {splitTaggedText(t('rich')).map(({ text, tag }) =>
          tag ? (
            <strong key={text} class="font-semibold">
              {text}
            </strong>
          ) : (
            text
          )
        )}
      </DemoRow>
    </div>
  );
};
