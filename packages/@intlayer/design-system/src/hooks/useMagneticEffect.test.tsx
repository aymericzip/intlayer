import { afterEach, describe, expect, spyOn, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import type { FC } from 'react';
import { useMagneticEffect } from './useMagneticEffect';

const MagneticButton: FC<{ isEnabled?: boolean }> = ({ isEnabled }) => {
  const buttonRef = useMagneticEffect<HTMLButtonElement>({ isEnabled });

  return (
    <button ref={buttonRef} type="button">
      Save
    </button>
  );
};

/** jsdom lays nothing out: the button is 100 x 40, centered on (150, 120). */
const renderButton = (isEnabled?: boolean) => {
  const view = render(<MagneticButton isEnabled={isEnabled} />);
  const button = screen.getByRole('button');
  const setProperty = spyOn(button.style, 'setProperty');
  spyOn(button, 'getBoundingClientRect').mockReturnValue({
    left: 100,
    top: 100,
    width: 100,
    height: 40,
  } as DOMRect);

  /** Values given to `translate`, whether or not jsdom knows the property. */
  const getTranslations = () =>
    setProperty.mock.calls
      .filter(([property]) => property === 'translate')
      .map(([, value]) => value);

  return { ...view, getTranslations };
};

const movePointer = (
  clientX: number,
  clientY: number,
  pointerType = 'mouse'
) => {
  const event = new MouseEvent('pointermove', {
    clientX,
    clientY,
    bubbles: true,
  });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  document.dispatchEvent(event);
};

describe('useMagneticEffect', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('moves toward a close mouse, then back once it leaves', () => {
    const { getTranslations } = renderButton();

    movePointer(191, 120);
    movePointer(500, 500);
    movePointer(600, 600);

    expect(getTranslations()).toEqual(['3.00px 0.00px', '0px 0px']);
  });

  test('ignores a distant mouse and a touch pointer', () => {
    const { getTranslations } = renderButton();

    movePointer(500, 500);
    movePointer(191, 120, 'touch');

    expect(getTranslations()).toEqual([]);
  });

  test('is released when disabled', () => {
    const { getTranslations, rerender } = renderButton();

    movePointer(191, 120);
    rerender(<MagneticButton isEnabled={false} />);
    movePointer(191, 120);

    expect(getTranslations()).toEqual(['3.00px 0.00px', '0px 0px']);
  });
});
