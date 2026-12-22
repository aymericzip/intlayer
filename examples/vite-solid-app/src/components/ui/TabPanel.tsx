import type { JSX } from '@solidjs/web';
import { type Component } from 'solid-js';

type TabPanelProps = {
  isActive: boolean;
  class?: string;
  children: JSX.Element;
};

/**
 * One panel of a tab group. Every panel is rendered and the inactive ones are
 * only `hidden`, so the content of each tab stays in the HTML for crawlers and
 * AI agents.
 */
export const TabPanel: Component<TabPanelProps> = (props) => (
  <div hidden={!props.isActive} class={props.class}>
    {props.children}
  </div>
);
