/**
 * Pages served by the local callback servers of the CLI. They follow the
 * authentication pages of Studio (`AuthLayout`, `AuthPanel`), but are
 * self-contained, favicon aside: the server stops as soon as the page is sent.
 */

/** Same drawing as the `check` glyph of the design system. */
const CHECK_GLYPH = [
  '..........##',
  '.........##.',
  '........##..',
  '##.....##...',
  '.##...##....',
  '..##.##.....',
  '...###......',
  '....#.......',
] as const;

const GLYPH_CELL_SIZE = 6;
const GLYPH_SQUARE_SIZE = 4.5;

/** Side of a cell of the background grid, in pixels. */
const GRID_SIZE = 70;

/** Divides the grid evenly, so that the squares line up with its lines. */
const SQUARE_CELL_SIZE = GRID_SIZE / 5;

/** Side of the repeated background tile, in squares. */
const TILE_SQUARE_COUNT = 40;
const TILE_SIZE = TILE_SQUARE_COUNT * SQUARE_CELL_SIZE;

/** Share of the background squares that are drawn. */
const SQUARE_DENSITY = 0.14;

const LOGO_PATH =
  'M50 1a45 45 0 0 0 0 90h245a45 45 0 0 0 0-90zM50 176a45 45 0 0 0 0 90h380a45 45 0 0 0 0-90zM50 349a45 45 0 0 0 0 90h180a45 45 0 0 0 0-90z';

/** Loaded by the browser, so the CLI has no icon to serve. */
const FAVICON_URL = 'https://intlayer.org/favicon.ico';

/** Escapes text inserted into the page. */
const escapeHtml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

/** Stable pseudo-random number in [0, 1) for a position. */
const getPositionNoise = (column: number, row: number): number => {
  const noise = Math.sin(column * 127.1 + row * 311.7) * 43758.5453;

  return noise - Math.floor(noise);
};

const buildCheckGlyph = (): string => {
  const squares = CHECK_GLYPH.flatMap((line, row) =>
    [...line].flatMap((character, column) =>
      character === '#'
        ? [
            `<rect x="${column * GLYPH_CELL_SIZE}" y="${row * GLYPH_CELL_SIZE}" width="${GLYPH_SQUARE_SIZE}" height="${GLYPH_SQUARE_SIZE}" opacity="${(0.55 + ((column * 7 + row * 13) % 5) * 0.1125).toFixed(2)}"/>`,
          ]
        : []
    )
  );

  return `<svg aria-hidden="true" fill="currentColor" width="${CHECK_GLYPH[0].length * GLYPH_CELL_SIZE}" height="${CHECK_GLYPH.length * GLYPH_CELL_SIZE}">${squares.join('')}</svg>`;
};

/** Brand background: a thin grid, and squares fading out near the text. */
const buildBackground = (): string => {
  const squares = Array.from(
    { length: TILE_SQUARE_COUNT * TILE_SQUARE_COUNT },
    (_, index) => {
      const column = index % TILE_SQUARE_COUNT;
      const row = Math.floor(index / TILE_SQUARE_COUNT);
      const noise = getPositionNoise(column, row);

      if (noise > SQUARE_DENSITY) return '';

      const level = 1 - noise / SQUARE_DENSITY;
      const size = Math.round(4 + level * 6);
      const offset = (SQUARE_CELL_SIZE - size) / 2;

      return `<rect x="${column * SQUARE_CELL_SIZE + offset}" y="${row * SQUARE_CELL_SIZE + offset}" width="${size}" height="${size}" opacity="${(0.04 + level * 0.16).toFixed(2)}"/>`;
    }
  );

  return `<div class="background" aria-hidden="true">
      <svg class="grid"><defs><pattern id="grid" width="${GRID_SIZE}" height="${GRID_SIZE}" patternUnits="userSpaceOnUse"><path d="M.5 ${GRID_SIZE}V.5H${GRID_SIZE}" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/></svg>
      <svg class="squares"><defs><pattern id="squares" width="${TILE_SIZE}" height="${TILE_SIZE}" patternUnits="userSpaceOnUse">${squares.join('')}</pattern></defs><rect width="100%" height="100%" fill="url(#squares)"/></svg>
    </div>`;
};

/** Colors, sizes and radii of the design system themes. */
const PAGE_STYLES = `
      :root {
        color-scheme: light dark;
        --background: oklch(1 0 0);
        --foreground: oklch(0.145 0 0);
        --card: oklch(98% 0 280);
        --border: oklch(0.922 0 0);
        --neutral: oklch(0.556 0 0);
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --background: oklch(0.145 0 0);
          --foreground: oklch(0.985 0 0);
          --card: oklch(0.205 0 0);
          --border: oklch(0.3 0 0);
          --neutral: oklch(0.708 0 0);
        }
      }
      * { box-sizing: border-box; margin: 0; }
      html {
        font-family: 'Geist', 'Inter', ui-sans-serif, system-ui, sans-serif;
        font-size: 75%;
        -webkit-font-smoothing: antialiased;
      }
      body {
        position: relative;
        isolation: isolate;
        display: flex;
        flex-direction: column;
        min-height: 100vh;
        background: var(--background);
        color: var(--foreground);
        line-height: 1.5;
      }
      .background { position: absolute; inset: 0; z-index: -1; overflow: hidden; }
      .background svg { position: absolute; inset: 0; width: 100%; height: 100%; }
      .grid { stroke: var(--border); opacity: 0.3; }
      .squares {
        fill: var(--foreground);
        -webkit-mask-image: radial-gradient(ellipse at center, transparent 35%, black 90%);
        mask-image: radial-gradient(ellipse at center, transparent 35%, black 90%);
      }
      .brand { padding: 1.5rem 2rem; }
      .brand svg { display: block; height: 1.875rem; width: auto; }
      main {
        display: flex;
        flex: 1;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2rem;
        padding: 3rem 1rem 8rem;
      }
      header { display: flex; flex-direction: column; align-items: center; gap: 1rem; text-align: center; }
      h1 {
        margin-top: 0.5rem;
        font-size: 2.25rem;
        font-weight: 500;
        line-height: 1.25;
        letter-spacing: -0.035em;
        text-wrap: balance;
      }
      header p { max-width: 28rem; color: var(--neutral); font-size: 1rem; line-height: 1.625; text-wrap: pretty; }
      .card {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
        width: 100%;
        max-width: 42rem;
        padding: 1.25rem;
        border: 1.3px solid var(--border);
        border-radius: 2rem;
        background: color-mix(in oklab, var(--card) 70%, transparent);
        -webkit-backdrop-filter: blur(8px);
        backdrop-filter: blur(8px);
      }
      h2 { font-size: 1rem; font-weight: 500; }
      code, pre { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
      pre {
        overflow-x: auto;
        padding: 0.75rem 1rem;
        border-radius: 0.75rem;
        background: color-mix(in oklab, var(--neutral) 10%, transparent);
        font-size: 1rem;
        line-height: 1.75;
      }
      pre .name { color: var(--neutral); }
      button {
        min-height: 2.5rem;
        padding: 0 1.5rem;
        border: 0;
        border-radius: 0.75rem;
        background: var(--foreground);
        color: var(--background);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
        transition: box-shadow 300ms, opacity 300ms, transform 100ms;
      }
      button:hover { opacity: 0.9; }
      button:hover, button:focus-visible {
        outline: none;
        box-shadow: 0 0 0 5px color-mix(in oklab, var(--foreground) 20%, transparent);
      }
      pre:focus-visible { outline: 2px solid var(--neutral); outline-offset: 2px; }
      @supports (corner-shape: squircle) {
        .card, pre, button { corner-shape: squircle; }
        .card { border-radius: 2.5rem; }
        pre, button { border-radius: 1rem; }
      }
      @media (min-width: 48rem) { .card { padding: 1.75rem; } }
      @media (max-width: 48rem) { .squares { display: none; } }
      @media (prefers-reduced-motion: no-preference) { button:active { transform: scale(0.99); } }
      @media (prefers-reduced-motion: reduce) { button { transition: none; } }`;

const CLOSE_TAB_SCRIPT = `
      window.close();
      setTimeout(() => { window.close(); }, 1000);`;

const COPY_SCRIPT = `
      const copyButton = document.getElementById('copy-button');
      const envFileContent = document.getElementById('env-file-content');
      let resetTimeout;
      copyButton.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(envFileContent.textContent);
          copyButton.textContent = 'Copied';
        } catch {
          window.getSelection().selectAllChildren(envFileContent);
          copyButton.textContent = 'Copy failed: copy the selected text';
        }
        clearTimeout(resetTimeout);
        resetTimeout = setTimeout(() => { copyButton.textContent = 'Copy'; }, 2000);
      });`;

/** Dims the variable names, so that the values stand out. */
const highlightEnvFileContent = (envFileContent: string): string =>
  envFileContent
    .split('\n')
    .map((line) => {
      const nameLength = line.indexOf('=') + 1;

      return `<span class="name">${escapeHtml(line.slice(0, nameLength))}</span>${escapeHtml(line.slice(nameLength))}`;
    })
    .join('\n');

const buildEnvFileCard = (envFileContent: string): string => `
      <section class="card">
        <h2>Add these lines to your <code>.env</code> file</h2>
        <pre id="env-file-content" tabindex="0">${highlightEnvFileContent(envFileContent)}</pre>
        <button type="button" id="copy-button" aria-live="polite">Copy</button>
      </section>`;

export type CallbackPageOptions = {
  title: string;
  message: string;
  /**
   * `.env` content to copy. When set, the tab stays open so it can be copied;
   * otherwise it closes itself.
   */
  envFileContent?: string;
};

/** Page shown once the browser handed its result back to the CLI. */
export const buildCallbackPage = ({
  title,
  message,
  envFileContent,
}: CallbackPageOptions): string => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)} - Intlayer CLI</title>
    <link rel="icon" href="${FAVICON_URL}" referrerpolicy="no-referrer">
    <style>${PAGE_STYLES}
    </style>
  </head>
  <body>
    ${buildBackground()}
    <div class="brand">
      <svg viewBox="0 0 480 440" fill="currentColor" role="img" aria-label="Intlayer"><path d="${LOGO_PATH}"/></svg>
    </div>
    <main>
      <header>
        ${buildCheckGlyph()}
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(message)}</p>
      </header>${envFileContent ? buildEnvFileCard(envFileContent) : ''}
    </main>
    <script>${envFileContent ? COPY_SCRIPT : CLOSE_TAB_SCRIPT}
    </script>
  </body>
</html>`;
