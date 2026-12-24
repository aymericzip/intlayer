/** Host and path of a URL, without the protocol. */
export const getDisplayedUrl = (url: string): string =>
  url.replace(/^https?:\/\//, '').replace(/\/$/, '');
