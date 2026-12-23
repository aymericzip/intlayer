import type { FC, SVGProps } from 'react';
import { cn } from './cn';

type IconProps = SVGProps<SVGSVGElement>;

const iconProps: IconProps = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

/** Mirrors an arrow on right-to-left pages (Arabic, Hebrew). */
const DIRECTIONAL_CLASS_NAME = 'rtl:-scale-x-100';

export const ArrowUpRightIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    {...iconProps}
    {...props}
    className={cn(DIRECTIONAL_CLASS_NAME, className)}
  >
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
);

export const SunIcon: FC<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

export const MoonIcon: FC<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);

export const GlobeIcon: FC<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
  </svg>
);

export const ChevronDownIcon: FC<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const CheckIcon: FC<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const CopyIcon: FC<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <rect width="14" height="14" x="8" y="8" rx="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

export const ArrowRightIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    {...iconProps}
    {...props}
    className={cn(DIRECTIONAL_CLASS_NAME, className)}
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const InfoIcon: FC<IconProps> = (props) => (
  <svg {...iconProps} {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

/** The Intlayer mark: three bars, as on intlayer.org. */
export const IntlayerMark: FC<IconProps> = (props) => (
  <svg
    viewBox="0 0 480 448"
    width={18}
    height={17}
    fill="currentColor"
    aria-hidden
    {...props}
  >
    <rect x="5" y="1" width="335" height="90" rx="45" />
    <rect x="5" y="176" width="470" height="90" rx="45" />
    <rect x="5" y="349" width="270" height="90" rx="45" />
  </svg>
);

/** The Astro mark (rocket and flame), drawn in the current color. */
export const AstroMark: FC<IconProps> = (props) => (
  <svg
    viewBox="0 10.8 24.1 30.1"
    width={13}
    height={16}
    fill="currentColor"
    aria-hidden
    {...props}
  >
    <path d="M7.77 36.35C6.4 35.11 6 32.51 6.57 30.62c.99 1.2 2.35 1.57 3.75 1.78 2.18.33 4.31.2 6.33-.78.23-.12.44-.27.7-.42.18.55.23 1.1.17 1.67a4.56 4.56 0 0 1-1.94 3.23c-.43.32-.9.61-1.34.91-1.38.94-1.76 2.03-1.24 3.62l.05.17a3.63 3.63 0 0 1-1.6-1.38 3.87 3.87 0 0 1-.63-2.1c0-.37 0-.74-.05-1.1-.13-.9-.55-1.3-1.33-1.32a1.56 1.56 0 0 0-1.63 1.26c0 .06-.03.12-.05.2Z" />
    <path d="M.02 30.31s4.02-1.95 8.05-1.95l3.04-9.4c.11-.45.44-.76.82-.76.37 0 .7.31.82.76l3.04 9.4c4.77 0 8.05 1.95 8.05 1.95L17 11.71c-.2-.56-.53-.91-.98-.91H7.83c-.44 0-.76.35-.97.9L.02 30.31Z" />
  </svg>
);
