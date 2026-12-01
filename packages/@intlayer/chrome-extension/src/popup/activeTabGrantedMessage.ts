/**
 * Runtime message sent by the background worker when a toolbar click granted
 * `activeTab` on a tab, so an open panel can inspect it again.
 */
export const ACTIVE_TAB_GRANTED_MESSAGE = 'intlayer:active-tab-granted';

export type ActiveTabGrantedMessage = {
  type: typeof ACTIVE_TAB_GRANTED_MESSAGE;
  tabId?: number;
};

/** Narrows an unknown runtime message to {@link ActiveTabGrantedMessage}. */
export const isActiveTabGrantedMessage = (
  message: unknown
): message is ActiveTabGrantedMessage =>
  typeof message === 'object' &&
  message !== null &&
  (message as { type?: unknown }).type === ACTIVE_TAB_GRANTED_MESSAGE;
