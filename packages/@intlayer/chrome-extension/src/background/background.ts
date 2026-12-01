import { ACTIVE_TAB_GRANTED_MESSAGE } from '../popup/activeTabGrantedMessage';

/**
 * Background worker: opens the scanner in the browser sidebar when the
 * toolbar icon is clicked, instead of a popup over the page.
 *
 * - Chrome / Edge: the click is handled here and opens the `side_panel` with
 *   `chrome.sidePanel.open`. `setPanelBehavior({ openPanelOnActionClick })` is
 *   NOT used: with it, `action.onClicked` never fires and Chrome does not grant
 *   `activeTab`, so the panel could not read the page it was opened on.
 * - Firefox: no `sidePanel` API, so the click toggles the `sidebar_action`.
 */

type FirefoxSidebarAction = {
  toggle: () => Promise<void>;
};

type FirefoxBrowserNamespace = {
  sidebarAction?: FirefoxSidebarAction;
};

const firefoxSidebarAction = (
  globalThis as { browser?: FirefoxBrowserNamespace }
).browser?.sidebarAction;

// Chrome persists the panel behavior: reset the value earlier versions set,
// otherwise `action.onClicked` stays silent after an update.
void chrome.sidePanel?.setPanelBehavior({ openPanelOnActionClick: false });

chrome.action.onClicked.addListener((tab) => {
  // `toggle()` / `open()` need the user gesture: call them synchronously.
  if (!chrome.sidePanel) {
    void firefoxSidebarAction?.toggle();
    return;
  }

  if (tab.windowId === undefined) return;

  void chrome.sidePanel.open({ windowId: tab.windowId });

  // The click granted `activeTab` on this tab: an already open panel reruns
  // its detection (no `permissions.onAdded` event fires for `activeTab`).
  // Rejects when no panel is listening yet, which is expected.
  void chrome.runtime
    .sendMessage({ type: ACTIVE_TAB_GRANTED_MESSAGE, tabId: tab.id })
    .catch(() => undefined);
});
