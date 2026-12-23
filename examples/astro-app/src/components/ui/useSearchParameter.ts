import { useBrowserValue } from './useBrowserValue';

/** Fired when this page changes the query: `popstate` only covers back/forward. */
const SEARCH_CHANGE_EVENT = 'search-parameter-change';

const subscribeToSearch = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(SEARCH_CHANGE_EVENT, onChange);

  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(SEARCH_CHANGE_EVENT, onChange);
  };
};

/**
 * One query parameter of the page, such as `?post=…`, and its setter, which
 * pushes a history entry without loading the page. A pre-rendered page has no
 * query on the server: the value is `null` until hydration is done.
 */
export const useSearchParameter = (
  name: string
): [string | null, (value: string | null) => void] => {
  const value = useBrowserValue(
    () => new URLSearchParams(window.location.search).get(name),
    null,
    subscribeToSearch
  );

  const setValue = (nextValue: string | null) => {
    const url = new URL(window.location.href);

    if (nextValue === null) url.searchParams.delete(name);
    else url.searchParams.set(name, nextValue);

    history.pushState(history.state, '', url);
    window.dispatchEvent(new Event(SEARCH_CHANGE_EVENT));
  };

  return [value, setValue];
};
