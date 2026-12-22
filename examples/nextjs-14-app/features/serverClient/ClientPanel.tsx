'use client';

import { useIntlayer, useLocale } from 'next-intlayer';
import { useNumber } from 'next-intlayer/format';
import type { FC } from 'react';
import { createDemoState } from '../../components/ui/createDemoState';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
import { PanelFact, RenderedPanel } from './RenderedPanel';

const useItemCount = createDemoState<number>();

/** Same values as `ServerPanel`: both panels start identical. */
const DEMO_NUMBER = 1234567.89;
const INITIAL_ITEM_COUNT = 2;

/**
 * Client Component: the same calls as `ServerPanel`, after `'use client'`.
 * Pre-rendered too, then hydrated: the button only works in the browser.
 */
export const ClientPanel: FC = () => {
  const content = useIntlayer('server-client-demo');
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const [itemCount, setItemCount] = useItemCount(INITIAL_ITEM_COUNT);
  // `false` in the pre-rendered HTML, `true` once React has hydrated
  const isHydrated = useBrowserValue(() => true, false);

  return (
    <RenderedPanel
      isLive={isHydrated}
      badge={isHydrated ? content.badges.browser : content.badges.hydrating}
      heading={content.heading}
      action={
        <button
          type="button"
          onClick={() => setItemCount(itemCount + 1)}
          className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-border px-3 text-sm transition-colors hover:bg-card-hover active:scale-[0.98]"
        >
          {content.addItem}
        </button>
      }
    >
      <PanelFact label={content.facts.locale}>
        <code dir="ltr">{locale}</code>
      </PanelFact>
      <PanelFact label={content.facts.number}>
        {formatNumber(DEMO_NUMBER)}
      </PanelFact>
      <PanelFact label={content.facts.cart}>
        <span aria-live="polite">{content.cart(itemCount)}</span>
      </PanelFact>
    </RenderedPanel>
  );
};
