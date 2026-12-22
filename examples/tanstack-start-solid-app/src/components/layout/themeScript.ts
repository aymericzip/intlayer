/**
 * Inline script of the `<head>`: applies the saved theme, else the system one,
 * while the browser parses the HTML, before the first paint.
 */
export const THEME_SCRIPT = `try {
  const savedTheme = localStorage.getItem('theme');
  document.documentElement.dataset.theme =
    savedTheme === 'light' || savedTheme === 'dark'
      ? savedTheme
      : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
} catch {}`;
