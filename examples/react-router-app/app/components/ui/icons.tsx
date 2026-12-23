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

/** The React Router mark, drawn in the current color. */
export const ReactRouterMark: FC<IconProps> = (props) => (
  <svg
    viewBox="0 0 24 24"
    width={18}
    height={18}
    fill="currentColor"
    aria-hidden
    {...props}
  >
    <path d="M12.118 5.466a2.306 2.306 0 00-.623.08c-.278.067-.702.332-.953.583-.41.423-.49.609-.662 1.469-.08.423.41 1.43.847 1.734.45.317 1.085.502 2.065.608 1.429.16 1.84.636 1.84 2.197 0 1.377-.385 1.747-1.96 1.906-1.707.172-2.58.834-2.765 2.117-.106.781.41 1.76 1.125 2.091 1.627.768 3.15-.198 3.467-2.196.211-1.284.622-1.642 1.998-1.747 1.588-.133 2.409-.675 2.713-1.787.278-1.02-.304-2.157-1.297-2.554-.264-.106-.873-.238-1.35-.291-1.495-.16-1.879-.424-2.038-1.39-.225-1.337-.317-1.562-.794-2.09a2.174 2.174 0 00-1.613-.73zm-4.785 4.36a2.145 2.145 0 00-.497.048c-1.469.318-2.17 2.051-1.35 3.295 1.178 1.774 3.944.953 3.97-1.177.012-1.193-.98-2.143-2.123-2.166zM2.089 14.19a2.22 2.22 0 00-.427.052c-2.158.476-2.237 3.626-.106 4.182.53.145.582.145 1.111.013 1.191-.318 1.866-1.456 1.549-2.607-.278-1.02-1.144-1.664-2.127-1.64zm19.824.008c-.233.002-.477.058-.784.162-1.39.477-1.866 2.092-.98 3.336.557.794 1.96 1.058 2.82.516 1.416-.874 1.363-3.057-.093-3.746-.38-.186-.663-.271-.963-.268z" />
  </svg>
);
