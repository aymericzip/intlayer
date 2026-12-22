import type { Handle, RemixNode } from 'remix/component';
import { cn } from './cn';

type IconProps = {
  class?: string;
  /** Width and height, in pixels. */
  size?: number;
};

/** Mirrors an arrow on right-to-left pages (Arabic, Hebrew). */
const DIRECTIONAL_CLASS_NAME = 'rtl:-scale-x-100';

/** A 24×24 stroked icon, in the current color. */
const createIcon =
  (paths: RemixNode, isDirectional = false) =>
  (handle: Handle<IconProps>) =>
  () => (
    <svg
      width={handle.props.size ?? 16}
      height={handle.props.size ?? 16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={1.5}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      class={cn(isDirectional && DIRECTIONAL_CLASS_NAME, handle.props.class)}
    >
      {paths}
    </svg>
  );

export const ArrowUpRightIcon = createIcon(
  <path d="M7 17 17 7M7 7h10v10" />,
  true
);

export const ArrowRightIcon = createIcon(
  <path d="M5 12h14M13 6l6 6-6 6" />,
  true
);

export const SunIcon = createIcon(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </>
);

export const MoonIcon = createIcon(
  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
);

export const GlobeIcon = createIcon(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
  </>
);

export const ChevronDownIcon = createIcon(<path d="m6 9 6 6 6-6" />);

export const CheckIcon = createIcon(<path d="M20 6 9 17l-5-5" />);

export const CopyIcon = createIcon(
  <>
    <rect width="14" height="14" x="8" y="8" rx="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </>
);

export const InfoIcon = createIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </>
);

/** The Intlayer mark: three bars, as on intlayer.org. */
export const IntlayerMark = (handle: Handle<IconProps>) => () => (
  <svg
    viewBox="0 0 480 448"
    width={18}
    height={17}
    fill="currentColor"
    aria-hidden="true"
    class={handle.props.class}
  >
    <rect x="5" y="1" width="335" height="90" rx="45" />
    <rect x="5" y="176" width="470" height="90" rx="45" />
    <rect x="5" y="349" width="270" height="90" rx="45" />
  </svg>
);

/** The Remix mark, drawn in the current color. */
export const RemixMark = (handle: Handle<IconProps>) => () => (
  <svg
    viewBox="0 0 464 201"
    width={30}
    height={13}
    fill="currentColor"
    aria-hidden="true"
    class={handle.props.class}
  >
    <path d="M380.685 0.149414L380.68 0.154297V0.15918C433.871 0.15918 470.618 24.03 462.763 53.4785L457.439 73.4189C449.582 102.868 400.099 126.739 346.907 126.739H341.464L453.195 200.005H273.808L183.487 130.286C179.872 127.968 175.675 126.737 171.386 126.737H20.3965L34.624 73.4121H299.088C309.03 73.4121 318.287 68.9481 319.757 63.4414H319.762C321.231 57.9345 314.357 53.4697 304.41 53.4697H39.9443L54.1689 0.149414H380.685ZM145.9 145.143C150.911 145.143 154.561 149.916 153.263 154.778L141.199 199.998H0.853516L15.4873 145.143H145.9Z" />
  </svg>
);
