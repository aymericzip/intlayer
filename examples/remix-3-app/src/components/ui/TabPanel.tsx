import type { Handle, RemixNode } from 'remix/component';
import { getTabPanelId } from './public/TabControl';

type TabPanelProps = {
  /** Same prefix as the `TabControl` of the group. */
  panelIdPrefix: string;
  value: string;
  isActive: boolean;
  /**
   * Leaves `hidden` to the browser on client navigations. Off for panels the
   * server picks, such as those of a frame reloaded with a new `?api=`.
   */
  isBrowserOwned?: boolean;
  class?: string;
  children?: RemixNode;
};

/**
 * One panel of a tab group. Every panel is rendered and the inactive ones are
 * only `hidden`, so the content of each tab stays in the HTML for crawlers and
 * AI agents. `hidden` belongs to the browser once a `TabControl` flips it:
 * client navigations (a locale switch) keep the chosen tab.
 */
export const TabPanel = (handle: Handle<TabPanelProps>) => () => (
  <div
    id={getTabPanelId(handle.props.panelIdPrefix, handle.props.value)}
    hidden={!handle.props.isActive}
    data-rmx-preserve-attrs={
      handle.props.isBrowserOwned === false ? undefined : 'hidden'
    }
    class={handle.props.class}
  >
    {handle.props.children}
  </div>
);
