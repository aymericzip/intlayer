import { afterEach, describe, expect, it, spyOn } from 'bun:test';
import { cleanup, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { MagneticButton } from './MagneticButton';

/** Moves the mouse next to the center of the button, laid out at (0, 0). */
const moveMouseOver = (button: HTMLElement) => {
  spyOn(button, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width: 100,
    height: 40,
  } as DOMRect);
  const setProperty = spyOn(button.style, 'setProperty');
  const event = new MouseEvent('pointermove', { clientX: 91, clientY: 20 });
  Object.defineProperty(event, 'pointerType', { value: 'mouse' });
  document.dispatchEvent(event);

  return setProperty;
};

describe('MagneticButton', () => {
  afterEach(cleanup);

  it('follows the mouse and forwards its ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <MagneticButton label="Continue" ref={ref}>
        Continue
      </MagneticButton>
    );
    const button = screen.getByRole('button');

    expect(ref.current === button).toBe(true);
    expect(moveMouseOver(button)).toHaveBeenCalledWith(
      'translate',
      '3.00px 0.00px'
    );
  });

  it('stays in place while loading', () => {
    render(
      <MagneticButton label="Continue" isLoading>
        Continue
      </MagneticButton>
    );

    expect(moveMouseOver(screen.getByRole('button'))).not.toHaveBeenCalled();
  });
});
