/** Host and path of a URL, without the protocol. */
export const getDisplayedUrl = (url: string): string =>
  url.replace(/^https?:\/\//, '').replace(/\/$/, '');

/** URLs of a text field with one URL per line. */
export const parseURLLines = (value = ''): string[] =>
  value.split(/\s+/).filter(Boolean);

/** Whether a value is an absolute http(s) URL. */
export const isWebURL = (value: string): boolean =>
  URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);
