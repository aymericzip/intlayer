import type { FC } from 'react';

/** The bars are separate shapes, so that each one can move by itself. */
const LOGO_BARS = [
  { y: 0, width: 337 },
  { y: 175, width: 472 },
  { y: 348, width: 272 },
];

export type LogoMotionProps = {
  /**
   * Changes the length of the bars when the link or button that holds the logo
   * is hovered or focused, see `styles/icons.css`.
   */
  isAnimated?: boolean;
};

/** The three bars of the logo, in the coordinates of its 480 × 448 box. */
export const LogoBars: FC<LogoMotionProps> = ({ isAnimated = false }) => (
  <g
    className={isAnimated ? 'icon' : undefined}
    data-motion={isAnimated ? 'translate-lines' : undefined}
    fill="currentColor"
  >
    {LOGO_BARS.map(({ y, width }) => (
      <rect
        key={y}
        x={4}
        y={y}
        width={width}
        height={92}
        rx={46}
        className="icon-part"
      />
    ))}
  </g>
);
