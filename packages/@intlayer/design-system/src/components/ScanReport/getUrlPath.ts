/** Path and query of a URL, or the URL itself when it cannot be parsed. */
export const getUrlPath = (url: string): string => {
  const parsedUrl = URL.parse(url);

  return parsedUrl ? `${parsedUrl.pathname}${parsedUrl.search}` : url;
};
