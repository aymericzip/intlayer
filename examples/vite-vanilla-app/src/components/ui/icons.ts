import { cn, html, type SafeHtml } from './html';

type IconOptions = { className?: string; size?: number };

/** Mirrors an arrow on right-to-left pages (Arabic, Hebrew). */
const DIRECTIONAL_CLASS_NAME = 'rtl:-scale-x-100';

/** A 24×24 stroked icon, drawn in the current color. */
const icon =
  (paths: SafeHtml, isDirectional = false) =>
  ({ className, size = 16 }: IconOptions = {}): SafeHtml =>
    html`<svg
      width="${size}"
      height="${size}"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      class="${cn(isDirectional && DIRECTIONAL_CLASS_NAME, className)}"
    >
      ${paths}
    </svg>`;

export const arrowUpRightIcon = icon(
  html`<path d="M7 17 17 7M7 7h10v10" />`,
  true
);

export const arrowRightIcon = icon(
  html`<path d="M5 12h14M13 6l6 6-6 6" />`,
  true
);

export const sunIcon = icon(
  html`<circle cx="12" cy="12" r="4" /><path
      d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
    />`
);

export const moonIcon = icon(
  html`<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />`
);

export const globeIcon = icon(
  html`<circle cx="12" cy="12" r="10" /><path
      d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"
    />`
);

export const chevronDownIcon = icon(html`<path d="m6 9 6 6 6-6" />`);

export const checkIcon = icon(html`<path d="M20 6 9 17l-5-5" />`);

export const copyIcon = icon(
  html`<rect width="14" height="14" x="8" y="8" rx="2" /><path
      d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
    />`
);

export const infoIcon = icon(
  html`<circle cx="12" cy="12" r="9" /><path d="M12 16v-4M12 8h.01" />`
);

/** The Intlayer mark: three bars, as on intlayer.org. */
export const intlayerMark = (): SafeHtml =>
  html`<svg
    viewBox="0 0 480 448"
    width="18"
    height="17"
    fill="currentColor"
    aria-hidden="true"
  >
    <rect x="5" y="1" width="335" height="90" rx="45" />
    <rect x="5" y="176" width="470" height="90" rx="45" />
    <rect x="5" y="349" width="270" height="90" rx="45" />
  </svg>`;

/** The Vite mark, drawn in the current color. */
export const viteMark = ({ className }: IconOptions = {}): SafeHtml =>
  html`<svg
    viewBox="0 0 256 257"
    width="15"
    height="15"
    fill="currentColor"
    aria-hidden="true"
    class="${className}"
  >
    <path
      d="M255.153 37.938 134.897 252.976c-2.483 4.44-8.862 4.466-11.382.048L.875 37.958c-2.746-4.814 1.371-10.646 6.827-9.67l120.385 21.517a6.537 6.537 0 0 0 2.322-.004l117.867-21.483c5.438-.991 9.574 4.796 6.877 9.62Z"
      opacity="0.45"
    />
    <path
      d="M185.432.063 96.44 17.501a3.268 3.268 0 0 0-2.634 3.014l-5.474 92.456a3.268 3.268 0 0 0 3.997 3.378l24.777-5.718c2.318-.535 4.413 1.507 3.936 3.838l-7.361 36.047c-.495 2.426 1.782 4.5 4.151 3.78l15.304-4.649c2.372-.72 4.652 1.36 4.15 3.788l-11.698 56.621c-.732 3.542 3.979 5.473 5.943 2.437l1.313-2.028 72.516-144.72c1.215-2.423-.88-5.186-3.54-4.672l-25.505 4.922c-2.396.462-4.435-1.77-3.759-4.114l16.646-57.705c.677-2.35-1.37-4.583-3.769-4.113Z"
    />
  </svg>`;
