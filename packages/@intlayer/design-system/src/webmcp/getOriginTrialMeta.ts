/** `<meta>` descriptor enabling a Chrome origin trial. */
export type OriginTrialMeta = { httpEquiv: 'origin-trial'; content: string };

/**
 * Head entries joining the WebMCP origin trial. Until WebMCP ships by default,
 * Chrome only exposes the API to origins that serve a registered token.
 *
 * @param token - Public token of the origin; none leaves the trial off.
 * @see https://developer.chrome.com/docs/web-platform/origin-trials
 */
export const getOriginTrialMeta = (token?: string): OriginTrialMeta[] =>
  token ? [{ httpEquiv: 'origin-trial', content: token }] : [];
