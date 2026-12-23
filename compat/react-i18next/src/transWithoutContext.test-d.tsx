import { describe, it } from 'bun:test';
import type { TFunction } from 'i18next';
import { Trans as ContextTrans } from './Trans';
import { Trans } from './TransWithoutContext';

/** The `t` of next-i18next's `getT()` and `useT()`: the i18next type. */
declare const translate: TFunction<'trans-server'>;

describe('<Trans t={t}> with the i18next TFunction', () => {
  it('takes the `t` of getT() in both Trans', () => {
    void (
      <Trans t={translate} i18nKey="rich" components={{ bold: <strong /> }} />
    );
    void (<ContextTrans t={translate} i18nKey="rich" />);
  });

  it('still rejects a `t` that is not a function', () => {
    // @ts-expect-error — `t` must be a translate function
    void (<Trans t="rich" i18nKey="rich" />);
  });
});
