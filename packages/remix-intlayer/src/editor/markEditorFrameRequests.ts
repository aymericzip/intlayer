/** Header Remix sends when it fetches a page to navigate to it. */
const REMIX_FRAME_HEADER = 'x-remix-frame';

/** See `EDITOR_FRAME_HEADER`, which this module cannot import: server only. */
const EDITOR_FRAME_HEADER = 'x-intlayer-editor';

/**
 * Marks the page fetches of Remix as made inside the editor frame, so the
 * server keeps rendering selectable content after a client navigation.
 *
 * @returns Restores the original `fetch`.
 */
export const markEditorFrameRequests = (): (() => void) => {
  const originalFetch = window.fetch;

  const fetchWithMark = (
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> => {
    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined)
    );

    if (!headers.has(REMIX_FRAME_HEADER)) {
      return originalFetch.call(window, input, init);
    }

    headers.set(EDITOR_FRAME_HEADER, 'true');

    return originalFetch.call(window, input, { ...init, headers });
  };

  window.fetch = Object.assign(fetchWithMark, originalFetch);

  const markedFetch = window.fetch;

  return () => {
    // Another script may have replaced it since
    if (window.fetch === markedFetch) window.fetch = originalFetch;
  };
};
