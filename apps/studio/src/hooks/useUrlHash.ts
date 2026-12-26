import { useSyncExternalStore } from 'react';

/** Fired after history API updates, which never emit `hashchange`. */
export const HASH_REPLACED_EVENT = 'intlayer:hash-replaced';

const subscribeToHash = (onStoreChange: () => void): (() => void) => {
  window.addEventListener('hashchange', onStoreChange);
  window.addEventListener(HASH_REPLACED_EVENT, onStoreChange);

  return () => {
    window.removeEventListener('hashchange', onStoreChange);
    window.removeEventListener(HASH_REPLACED_EVENT, onStoreChange);
  };
};

const getHashSnapshot = (): string =>
  decodeURIComponent(window.location.hash.replace(/^#/, ''));

/** The server never sees the hash; hydration starts on the default section. */
const getServerHashSnapshot = (): string => '';

/** Reads the URL hash (without `#`) and re-renders on hash updates. */
export const useUrlHash = (): string =>
  useSyncExternalStore(subscribeToHash, getHashSnapshot, getServerHashSnapshot);

/** Tells the `useUrlHash` readers that the history API changed the hash. */
export const notifyUrlHashChange = (): void => {
  window.dispatchEvent(new Event(HASH_REPLACED_EVENT));
};

/** Replaces the URL hash without piling up history entries. */
export const setUrlHash = (hash: string): void => {
  const url = new URL(window.location.href);
  url.hash = hash.replace(/^#/, '');
  window.history.replaceState(window.history.state, '', url);
  notifyUrlHashChange();
};
