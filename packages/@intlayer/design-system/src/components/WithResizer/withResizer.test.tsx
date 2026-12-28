import { afterEach, describe, expect, it, mock } from 'bun:test';
import { fireEvent, render } from '@testing-library/react';
import { WithResizer } from './index';

const getHandle = (container: HTMLElement): HTMLElement => {
  const handle = container.querySelector<HTMLElement>('[role="slider"]');
  if (!handle) throw new Error('resize handle not found');
  return handle;
};

afterEach(() => {
  for (const iframe of Array.from(document.querySelectorAll('iframe'))) {
    iframe.remove();
  }
});

describe('WithResizer', () => {
  it('disables pointer events on iframes while dragging and restores them on release', () => {
    // Iframes swallow pointer events once the cursor crosses them, which used
    // to freeze the drag and lose the release over the iframe (#524).
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);
    const styledIframe = document.createElement('iframe');
    styledIframe.style.pointerEvents = 'auto';
    document.body.appendChild(styledIframe);

    const { container } = render(
      <WithResizer initialWidth={300}>
        <div>panel</div>
      </WithResizer>
    );

    fireEvent.mouseDown(getHandle(container), { clientX: 300 });

    expect(iframe.style.pointerEvents).toBe('none');
    expect(styledIframe.style.pointerEvents).toBe('none');

    fireEvent.mouseUp(window);

    expect(iframe.style.pointerEvents).toBe('');
    expect(styledIframe.style.pointerEvents).toBe('auto');
  });

  it('restores iframe pointer events when unmounted mid-drag', () => {
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);

    const { container, unmount } = render(
      <WithResizer initialWidth={300}>
        <div>panel</div>
      </WithResizer>
    );

    fireEvent.mouseDown(getHandle(container), { clientX: 300 });
    expect(iframe.style.pointerEvents).toBe('none');

    unmount();
    expect(iframe.style.pointerEvents).toBe('');
  });

  it('resizes from the keyboard, within the limits', () => {
    const handleResizeStart = mock();
    const { container } = render(
      <WithResizer
        initialWidth={300}
        minWidth={100}
        maxWidth={400}
        onResizeStart={handleResizeStart}
      >
        <div>panel</div>
      </WithResizer>
    );
    const handle = getHandle(container);

    fireEvent.keyDown(handle, { key: 'End' });
    expect(handle.getAttribute('aria-valuenow')).toBe('400');

    fireEvent.keyDown(handle, { key: 'Home' });
    expect(handle.getAttribute('aria-valuenow')).toBe('100');
    expect(handleResizeStart).toHaveBeenCalledTimes(2);
  });

  it('follows a controlled width and reports user resizes only', () => {
    const handleWidthChange = mock();
    const renderResizer = (width: number) => (
      <WithResizer
        initialWidth={300}
        width={width}
        onWidthChange={handleWidthChange}
        maxWidth={600}
      >
        <div>panel</div>
      </WithResizer>
    );
    const { container, rerender } = render(renderResizer(300));

    rerender(renderResizer(450));
    expect(getHandle(container).getAttribute('aria-valuenow')).toBe('450');
    expect(handleWidthChange).not.toHaveBeenCalled();

    fireEvent.keyDown(getHandle(container), { key: 'End' });
    expect(handleWidthChange).toHaveBeenCalledWith(600);
  });

  it('restores the last expanded width when opened again', () => {
    const renderPanel = (isOpen: boolean) => (
      <WithResizer initialWidth={0} defaultOpenWidth={360} isOpen={isOpen}>
        <p>content</p>
      </WithResizer>
    );
    const { container, rerender } = render(renderPanel(false));
    const getWidth = () => getHandle(container).getAttribute('aria-valuenow');
    expect(getWidth()).toBe('0');

    rerender(renderPanel(true));
    expect(getWidth()).toBe('360');

    rerender(renderPanel(false));
    expect(getWidth()).toBe('0');

    rerender(renderPanel(true));
    expect(getWidth()).toBe('360');
  });
});
