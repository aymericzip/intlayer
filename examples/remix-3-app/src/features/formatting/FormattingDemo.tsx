import { useIntlayer } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';
import { FormattingPlayground } from './public/FormattingPlayground';

/** The controls in the browser, the formatted rows on the server. */
export const FormattingDemo = (_handle: Handle) => () => {
  const content = useIntlayer('formatting-card');

  return (
    <FormattingPlayground
      rowsUrl={getDemoFrameUrl(routes.demos.formatting.href())}
      apiLabel={content.apiLabel}
      amountLabel={content.amountLabel}
      apiLabels={{
        hooks: content.apis.hooks.label,
        functions: content.apis.functions.label,
        cachedIntl: content.apis.cachedIntl.label,
        useIntl: content.apis.useIntl.label,
        native: content.apis.native.label,
      }}
    />
  );
};
