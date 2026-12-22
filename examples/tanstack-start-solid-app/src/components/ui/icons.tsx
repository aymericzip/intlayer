import type { JSX } from '@solidjs/web';
import type { Component } from 'solid-js';
import { cn } from './cn';

type IconProps = JSX.IntrinsicElements['svg'];

const iconProps: IconProps = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 1.5,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  'aria-hidden': 'true',
};

/** Mirrors an arrow on right-to-left pages (Arabic, Hebrew). */
const DIRECTIONAL_CLASS_NAME = 'rtl:-scale-x-100';

export const ArrowUpRightIcon: Component<IconProps> = ({
  class: className,
  ...props
}) => (
  <svg {...iconProps} {...props} class={[DIRECTIONAL_CLASS_NAME, className]}>
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
);

export const SunIcon: Component<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

export const MoonIcon: Component<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);

export const GlobeIcon: Component<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
  </svg>
);

export const ChevronDownIcon: Component<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const CheckIcon: Component<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const CopyIcon: Component<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <rect width="14" height="14" x="8" y="8" rx="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

export const ArrowRightIcon: Component<IconProps> = ({
  class: className,
  ...props
}) => (
  <svg {...iconProps} {...props} class={[DIRECTIONAL_CLASS_NAME, className]}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const InfoIcon: Component<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

/** The Intlayer mark: three bars, as on intlayer.org. */
export const IntlayerMark: Component<IconProps> = (props) => (
  <svg
    viewBox="0 0 480 448"
    width={18}
    height={17}
    fill="currentColor"
    aria-hidden="true"
    {...props}
  >
    <rect x="5" y="1" width="335" height="90" rx="45" />
    <rect x="5" y="176" width="470" height="90" rx="45" />
    <rect x="5" y="349" width="270" height="90" rx="45" />
  </svg>
);

/** The TanStack emblem, filled with the current color through a mask. */
export const TanStackMark: Component<{ class?: string }> = (props) => (
  <span
    aria-hidden="true"
    class={cn(
      'inline-block size-4 bg-current mask-[url(/tanstack.svg)] mask-contain mask-center mask-no-repeat',
      props.class
    )}
  />
);
