import { describe, it } from 'bun:test';
import { Trans } from './Trans';
import { useTranslation } from './useTranslation';

declare module 'intlayer' {
  interface __DictionaryRegistry {
    'trans-cards': {
      key: 'trans-cards';
      content: { rich: 'Served by <bold>Intlayer</bold>' };
    };
  }
}

describe('<Trans t={t}> typing', () => {
  it('takes the `t` of useTranslation(), typed or scoped', () => {
    const TypedCard = () => {
      const { t } = useTranslation('trans-cards');

      return <Trans t={t} i18nKey="rich" components={{ bold: <strong /> }} />;
    };
    const ScopedCard = () => {
      const { t } = useTranslation('trans-cards', { keyPrefix: 'rich' });

      return <Trans t={t} i18nKey="rich" />;
    };

    void TypedCard;
    void ScopedCard;
  });

  it('still rejects a `t` that is not a function', () => {
    // @ts-expect-error — `t` must be a translate function
    void (<Trans t="rich" i18nKey="rich" />);
  });
});
