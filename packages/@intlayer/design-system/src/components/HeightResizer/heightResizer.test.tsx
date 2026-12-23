import { afterEach, describe, expect, it } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { HeightResizer } from './index';

afterEach(() => {
  for (const iframe of Array.from(document.querySelectorAll('iframe'))) {
    iframe.remove();
  }
});

describe('HeightResizer', () => {
  it('disables pointer events on iframes while dragging and restores them on release', () => {
    // Same iframe-swallows-pointer-events issue as WithResizer (#524).
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);

    render(
      <HeightResizer initialHeight={200}>
        <div>content</div>
      </HeightResizer>
    );

    fireEvent.mouseDown(screen.getByRole('slider'), { clientY: 100 });
    expect(iframe.style.pointerEvents).toBe('none');

    fireEvent.mouseUp(window);
    expect(iframe.style.pointerEvents).toBe('');
  });

  it('restores iframe pointer events when unmounted mid-drag', () => {
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);

    const { unmount } = render(
      <HeightResizer initialHeight={200}>
        <div>content</div>
      </HeightResizer>
    );

    fireEvent.mouseDown(screen.getByRole('slider'), { clientY: 100 });
    expect(iframe.style.pointerEvents).toBe('none');

    unmount();
    expect(iframe.style.pointerEvents).toBe('');
  });

  it('resizes from the keyboard and keeps the content out of the slider', () => {
    render(
      <HeightResizer initialHeight={200} minHeight={190}>
        <button type="button">inside</button>
      </HeightResizer>
    );

    const handle = screen.getByRole('slider');
    expect(handle.contains(screen.getByText('inside'))).toBe(false);

    fireEvent.keyDown(handle, { key: 'ArrowUp' });
    expect(handle.getAttribute('aria-valuenow')).toBe('224');

    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(handle.getAttribute('aria-valuenow')).toBe('190');
  });
});
