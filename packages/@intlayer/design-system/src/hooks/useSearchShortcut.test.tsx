import { describe, expect, it } from 'bun:test';
import { fireEvent, render } from '@testing-library/react';
import { useRef } from 'react';
import { useSearchShortcut } from './useSearchShortcut';

const Field = ({ id }: { id: string }) => {
  const ref = useRef<HTMLInputElement>(null);
  useSearchShortcut(ref);
  return <input id={id} ref={ref} />;
};

const pressFind = () => {
  const event = new KeyboardEvent('keydown', {
    key: 'f',
    ctrlKey: true,
    cancelable: true,
  });
  window.dispatchEvent(event);
  return event;
};

describe('useSearchShortcut', () => {
  it('focuses the input and prevents the browser find', () => {
    const { container } = render(<Field id="a" />);
    const event = pressFind();
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(container.querySelector('#a'));
  });

  it('only the most recently mounted input reacts', () => {
    const { container } = render(
      <>
        <Field id="a" />
        <Field id="b" />
      </>
    );
    pressFind();
    expect(document.activeElement).toBe(container.querySelector('#b'));
  });

  it('keeps the browser find when no input is mounted', () => {
    expect(pressFind().defaultPrevented).toBe(false);
  });

  it('ignores other keys', () => {
    render(<Field id="a" />);
    fireEvent.keyDown(window, { key: 'g', ctrlKey: true });
    expect(document.activeElement).toBe(document.body);
  });
});
