/**
 * Themes every code block is highlighted with.
 *
 * Shiki is always asked for both, with `defaultColor: false`, so each token
 * carries its light and dark colour as the `--shiki-light` / `--shiki-dark`
 * custom properties rather than a resolved `color`. The markup is therefore
 * theme-agnostic: it can be produced once — at build time — and never has to be
 * recomputed in the browser when the resolved theme changes.
 */
export const SHIKI_THEMES = {
  light: 'github-light',
  dark: 'github-dark',
} as const;

export type ShikiThemes = typeof SHIKI_THEMES;

/** Every theme id the fine-grained Shiki bundle can resolve. */
export type ShikiThemeId = ShikiThemes[keyof ShikiThemes];

/**
 * Theme colours too close to the background to be read (WCAG AA asks for a
 * 4.5:1 contrast), with a darker or lighter shade of the same hue.
 */
export const SHIKI_COLOR_REPLACEMENTS: Record<
  ShikiThemeId,
  Record<string, string>
> = {
  'github-light': {
    '#e36209': '#b84a00',
    '#22863a': '#176f2c',
    // Terminal: yellow, grey and green
    '#dbab09': '#8a6100',
    '#959da5': '#5f6872',
    '#28a745': '#176f2c',
  },
  'github-dark': { '#6a737d': '#8b949e' },
};
