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

  describe('when collapsible', () => {
    const originalOffsetWidth = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'offsetWidth'
    );

    const originalGetBoundingClientRect =
      HTMLElement.prototype.getBoundingClientRect;

    afterEach(() => {
      HTMLElement.prototype.getBoundingClientRect =
        originalGetBoundingClientRect;

      if (originalOffsetWidth) {
        Object.defineProperty(
          HTMLElement.prototype,
          'offsetWidth',
          originalOffsetWidth
        );
      }
    });

    /** Renders a collapsible resizer `width` px wide in the layout. */
    const renderCollapsible = (width: number, isOpen: boolean) => {
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        get: () => width,
      });
      HTMLElement.prototype.getBoundingClientRect = () =>
        new DOMRect(0, 0, width, 100);
      const handleCollapsedChange = mock();
      const handleWidthChange = mock();
      const { container } = render(
        <WithResizer
          initialWidth={300}
          width={width}
          minWidth={200}
          collapseWidth={140}
          maxWidth={400}
          isOpen={isOpen}
          onWidthChange={handleWidthChange}
          onCollapsedChange={handleCollapsedChange}
        >
          <div>panel</div>
        </WithResizer>
      );

      return {
        handle: getHandle(container),
        handleCollapsedChange,
        handleWidthChange,
      };
    };

    it('blocks at the minimum, collapses under collapseWidth, and opens again', () => {
      const { handle, handleCollapsedChange, handleWidthChange } =
        renderCollapsible(300, true);

      fireEvent.mouseDown(handle, { clientX: 300 });
      fireEvent.mouseMove(window, { clientX: 180 });
      expect(handleCollapsedChange).not.toHaveBeenCalled();
      expect(handleWidthChange).toHaveBeenLastCalledWith(200);

      fireEvent.mouseMove(window, { clientX: 100 });
      fireEvent.mouseMove(window, { clientX: 90 });
      expect(handleCollapsedChange.mock.calls).toEqual([[true]]);
      // The width of before the drag comes back when it opens
      expect(handleWidthChange).toHaveBeenLastCalledWith(300);

      fireEvent.mouseMove(window, { clientX: 250 });
      expect(handleCollapsedChange.mock.calls).toEqual([[true], [false]]);
      expect(handleWidthChange).toHaveBeenLastCalledWith(250);
      fireEvent.mouseUp(window);
    });

    it('opens when dragged from the collapsed state', () => {
      const { handle, handleCollapsedChange, handleWidthChange } =
        renderCollapsible(56, false);

      fireEvent.mouseDown(handle, { clientX: 56 });
      fireEvent.mouseMove(window, { clientX: 100 });
      expect(handleCollapsedChange).not.toHaveBeenCalled();

      fireEvent.mouseMove(window, { clientX: 260 });
      expect(handleCollapsedChange.mock.calls).toEqual([[false]]);
      expect(handleWidthChange).toHaveBeenLastCalledWith(260);
      fireEvent.mouseUp(window);
    });

    it('restores its own width when opened after a collapsing drag', () => {
      const offsetWidth = 350;
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        get: () => offsetWidth,
      });
      HTMLElement.prototype.getBoundingClientRect = () =>
        new DOMRect(0, 0, offsetWidth, 100);
      const renderResizer = (isOpen: boolean) => (
        <WithResizer
          initialWidth={offsetWidth}
          minWidth={200}
          collapseWidth={140}
          isOpen={isOpen}
          onCollapsedChange={() => undefined}
        >
          <div>panel</div>
        </WithResizer>
      );
      const { container, rerender } = render(renderResizer(true));
      const handle = getHandle(container);

      fireEvent.mouseDown(handle, { clientX: 350 });
      fireEvent.mouseMove(window, { clientX: 260 });
      fireEvent.mouseMove(window, { clientX: 50 });
      fireEvent.mouseUp(window);
      rerender(renderResizer(false));
      expect(handle.getAttribute('aria-valuenow')).toBe('0');

      rerender(renderResizer(true));
      expect(handle.getAttribute('aria-valuenow')).toBe('350');
    });

    it('toggles on double click', () => {
      const opened = renderCollapsible(300, true);
      fireEvent.doubleClick(opened.handle, { clientX: 298 });
      expect(opened.handleCollapsedChange).toHaveBeenLastCalledWith(true);

      const collapsed = renderCollapsible(56, false);
      fireEvent.doubleClick(collapsed.handle, { clientX: 54 });
      expect(collapsed.handleCollapsedChange).toHaveBeenLastCalledWith(false);
    });
  });
});
