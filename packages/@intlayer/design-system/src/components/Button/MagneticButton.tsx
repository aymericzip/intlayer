'use client';

import { useMagneticEffect } from '@hooks/useMagneticEffect';
import { composeRefs } from '@utils/composeRefs';
import type { FC } from 'react';
import { Button, type ButtonProps } from './Button';

/**
 * `Button` attracted by the mouse while it can be pressed. For the main action of
 * an area, one at most: the submit button of a `<Form>` already behaves this way.
 */
export const MagneticButton: FC<ButtonProps> = ({ ref, ...props }) => {
  const magneticRef = useMagneticEffect<HTMLButtonElement>({
    isEnabled: !props.disabled && !props.isLoading,
  });

  return <Button {...props} ref={composeRefs(magneticRef, ref)} />;
};
