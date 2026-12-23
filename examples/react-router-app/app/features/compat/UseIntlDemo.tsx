import { useTranslations } from '@intlayer/use-intl';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DemoRow } from '../../components/ui/DemoRow';

/**
 * use-intl code, unchanged: `useTranslations()` and `t.rich()`. next-intl
 * re-exports this API, so its client components read the same way.
 */
export const UseIntlDemo: FC<{ count: number }> = ({ count }) => {
  const { rows } = useIntlayer('compat-card');
  const t = useTranslations('compat-demo');

  return (
    <div>
      <DemoRow api={rows.interpolation} call="t('greeting', { name: 'Ada' })">
        {t('greeting', { name: 'Ada' })}
      </DemoRow>
      <DemoRow api={rows.plural} call="t('clicks', { count })">
        {t('clicks', { count })}
      </DemoRow>
      <DemoRow
        api={rows.richText}
        call={
          "t.rich('rich', {\n  bold: (chunks) => <strong>{chunks}</strong>,\n})"
        }
      >
        {t.rich('rich', {
          bold: (chunks) => <strong className="font-semibold">{chunks}</strong>,
        })}
      </DemoRow>
    </div>
  );
};
