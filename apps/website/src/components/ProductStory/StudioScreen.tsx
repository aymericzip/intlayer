import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import {
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  STUDIO_SCREENS,
  type StudioScreenName,
} from './studioScreens';

type StudioScreenProps = {
  name: StudioScreenName;
  /** Empty when the text beside the screen already describes it. */
  alt?: string;
  className?: string;
};

/**
 * Capture of Studio in the theme of the page. Both images are lazy, so the
 * hidden one is never downloaded.
 */
export const StudioScreen: FC<StudioScreenProps> = ({
  name,
  alt = '',
  className,
}) => {
  const { light, dark } = STUDIO_SCREENS[name];
  const imageProps = {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    loading: 'lazy',
    decoding: 'async',
  } as const;

  return (
    <>
      <img
        {...imageProps}
        alt={alt}
        src={light}
        className={cn('block h-auto w-full dark:hidden', className)}
      />
      <img
        {...imageProps}
        alt={alt}
        src={dark}
        className={cn('hidden h-auto w-full dark:block', className)}
      />
    </>
  );
};
