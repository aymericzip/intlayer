import { html, type SVGTemplateResult, svg, type TemplateResult } from 'lit';
import { cn } from './cn';

type IconProps = {
  className?: string;
  size?: number;
};

/** Mirrors an arrow on right-to-left pages (Arabic, Hebrew). */
const DIRECTIONAL_CLASS_NAME = 'rtl:-scale-x-100';

/**
 * A 24×24 stroke icon, drawn in the current color. Its shapes are `svg`
 * templates: an `html` one would create them outside the SVG namespace.
 */
const strokeIcon = (
  paths: SVGTemplateResult,
  { className, size = 16 }: IconProps = {}
): TemplateResult =>
  html`<svg
    width=${size}
    height=${size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class=${className ?? ''}
  >
    ${paths}
  </svg>`;

export const arrowUpRightIcon = ({ className, size }: IconProps = {}) =>
  strokeIcon(svg`<path d="M7 17 17 7M7 7h10v10" />`, {
    className: cn(DIRECTIONAL_CLASS_NAME, className),
    size,
  });

export const arrowRightIcon = ({ className, size }: IconProps = {}) =>
  strokeIcon(svg`<path d="M5 12h14M13 6l6 6-6 6" />`, {
    className: cn(DIRECTIONAL_CLASS_NAME, className),
    size,
  });

export const sunIcon = (props?: IconProps) =>
  strokeIcon(
    svg`<circle cx="12" cy="12" r="4" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
      />`,
    props
  );

export const moonIcon = (props?: IconProps) =>
  strokeIcon(svg`<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />`, props);

export const globeIcon = (props?: IconProps) =>
  strokeIcon(
    svg`<circle cx="12" cy="12" r="10" />
      <path
        d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"
      />`,
    props
  );

export const chevronDownIcon = (props?: IconProps) =>
  strokeIcon(svg`<path d="m6 9 6 6 6-6" />`, props);

export const checkIcon = (props?: IconProps) =>
  strokeIcon(svg`<path d="M20 6 9 17l-5-5" />`, props);

export const copyIcon = (props?: IconProps) =>
  strokeIcon(
    svg`<rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />`,
    props
  );

export const infoIcon = (props?: IconProps) =>
  strokeIcon(
    svg`<circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4M12 8h.01" />`,
    props
  );

/** The Intlayer mark: three bars, as on intlayer.org. */
export const intlayerMark = ({ className }: IconProps = {}) =>
  html`<svg
    viewBox="0 0 480 448"
    width="18"
    height="17"
    fill="currentColor"
    aria-hidden="true"
    class=${className ?? ''}
  >
    <rect x="5" y="1" width="335" height="90" rx="45" />
    <rect x="5" y="176" width="470" height="90" rx="45" />
    <rect x="5" y="349" width="270" height="90" rx="45" />
  </svg>`;

/** The Lit flame mark, drawn in the current color. */
export const litMark = ({ className }: IconProps = {}) =>
  html`<svg
    viewBox="0 0 256 320"
    width="13"
    height="16"
    fill="currentColor"
    aria-hidden="true"
    class=${className ?? ''}
  >
    <path
      d="M64 192V64l64-64v128l-64 64Zm128 128V192l64-64v128l-64 64ZM0 256V128l64 64-64 64Zm64 64V192l64 64-64 64Zm64-64V128l64-64v128l-64 64Z"
    />
  </svg>`;
