import { useIntlayer, useLocale } from 'next-intlayer';
import { useNumber } from 'next-intlayer/format';
import type { FC } from 'react';
import { PanelFact, RenderedPanel } from './RenderedPanel';

/** Fixed values: the page is pre-rendered, and both panels show the same. */
const DEMO_NUMBER = 1234567.89;
const INITIAL_ITEM_COUNT = 2;

/**
 * Server Component: no directive. Rendered at build time, its code stays on
 * the server. `next-intlayer` resolves to the server hooks here, through the
 * `react-server` export condition.
 */
export const ServerPanel: FC = () => {
  const content = useIntlayer('server-client-demo');
  const { locale } = useLocale();
  const formatNumber = useNumber();

  return (
    <RenderedPanel
      isLive
      badge={content.badges.server}
      heading={content.heading}
    >
      <PanelFact label={content.facts.locale}>
        <code dir="ltr">{locale}</code>
      </PanelFact>
      <PanelFact label={content.facts.number}>
        {formatNumber(DEMO_NUMBER)}
      </PanelFact>
      <PanelFact label={content.facts.cart}>
        {content.cart(INITIAL_ITEM_COUNT)}
      </PanelFact>
    </RenderedPanel>
  );
};
