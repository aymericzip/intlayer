const SPACES = /\s+/g;

/** Collapses white space, as a browser does when it renders text. */
export const normalizeText = (text: string): string =>
  text.replace(SPACES, ' ').trim();

/** Text of an HTML document, without its markup, scripts and styles. */
export const readPageText = (html: string): string => {
  let text = '';
  let ignoredDepth = 0;

  new HTMLRewriter()
    .on('script, style, template, noscript', {
      element: (element) => {
        ignoredDepth += 1;
        element.onEndTag(() => {
          ignoredDepth -= 1;
        });
      },
    })
    .onDocument({
      text: (chunk) => {
        if (ignoredDepth === 0) text += chunk.text;
      },
    })
    .transform(html);

  return normalizeText(text);
};
