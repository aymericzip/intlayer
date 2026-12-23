'use client';

import { FormattedMessage, useIntl } from '@intlayer/react-intl';
import { useIntlayer } from 'next-intlayer';
import type { FC } from 'react';
import { DemoRow } from '../../components/ui/DemoRow';

/**
 * react-intl code, unchanged: `useIntl()` and `<FormattedMessage>`. The first
 * segment of the id is the key of the dictionary.
 */
export const ReactIntlDemo: FC<{ count: number }> = ({ count }) => {
  const { rows } = useIntlayer('compat-card');
  const intl = useIntl();

  return (
    <div>
      <DemoRow
        api={rows.interpolation}
        call="intl.formatMessage({ id: 'compat-demo.greeting' }, { name: 'Ada' })"
      >
        {intl.formatMessage({ id: 'compat-demo.greeting' }, { name: 'Ada' })}
      </DemoRow>
      <DemoRow
        api={rows.plural}
        call={'<FormattedMessage id="compat-demo.clicks" values={{ count }} />'}
      >
        <FormattedMessage id="compat-demo.clicks" values={{ count }} />
      </DemoRow>
      <DemoRow
        api={rows.richText}
        call={
          '<FormattedMessage id="compat-demo.rich"\n  values={{ bold: (chunks) => <strong>{chunks}</strong> }} />'
        }
      >
        <FormattedMessage
          id="compat-demo.rich"
          values={{
            bold: (chunks) => (
              <strong className="font-semibold">{chunks}</strong>
            ),
          }}
        />
      </DemoRow>
    </div>
  );
};
