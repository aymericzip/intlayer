import { cn } from '@utils/cn';
import type { FC, SVGProps } from 'react';

/** Animation played when the action that holds the icon is hovered or focused. */
export type IconMotion =
  | 'beat'
  | 'grow'
  | 'hop'
  | 'quarter-turn'
  | 'shake'
  | 'slide-down'
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'spin'
  | 'spin-back'
  | 'stagger-lift'
  | 'stagger-pop'
  | 'swing'
  | 'turn-globe'
  | 'turn-page'
  | 'wave'
  | 'write';

export type IconPart = {
  /** SVG path data, in a 24 × 24 box. */
  path: string;
  /** Drawn at half opacity: the second tone of the icon. */
  isSecondary?: boolean;
  /** Moves by itself in the motions that animate parts of the icon. */
  isMoving?: boolean;
};

export type IconProps = SVGProps<SVGSVGElement> & {
  /** Width and height, 24 by default. */
  size?: number | string;
};

export type IconComponent = FC<IconProps>;

/**
 * Builds an icon component.
 *
 * The motion only plays inside an action (link, button, tab, menu item…), see
 * `styles/icons.css`. Elsewhere, the icon stays still.
 */
export const createIcon = (
  name: string,
  parts: IconPart[],
  motion?: IconMotion
): IconComponent => {
  const Icon: IconComponent = ({
    size = 24,
    className,
    children,
    ...props
  }) => {
    const isLabelled = Boolean(
      props['aria-label'] ?? props['aria-labelledby'] ?? props.role ?? children
    );

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={isLabelled ? undefined : true}
        data-motion={motion}
        className={cn('icon', `icon-${name}`, className)}
        {...props}
      >
        {children}
        {parts.map(({ path, isSecondary, isMoving }) => (
          <path
            key={path}
            d={path}
            opacity={isSecondary ? 0.5 : undefined}
            className={isMoving ? 'icon-part' : undefined}
          />
        ))}
      </svg>
    );
  };

  Icon.displayName = name;

  return Icon;
};
