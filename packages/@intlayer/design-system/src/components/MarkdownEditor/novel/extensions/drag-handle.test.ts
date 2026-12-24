import { afterEach, describe, expect, it } from 'bun:test';
import { getDragHandleShift, getFirstLineShift } from './drag-handle';

/** Handle placed at (40, 200) whose origin on screen is `origin`. */
const createHandle = (origin: { left: number; top: number }) => {
  const handle = document.createElement('div');
  handle.style.left = '40px';
  handle.style.top = '200px';
  handle.getBoundingClientRect = () =>
    new DOMRect(40 + origin.left, 200 + origin.top, 20, 24);
  return handle;
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('getDragHandleShift', () => {
  it('leaves the handle in place when the viewport is its origin', () => {
    const handle = createHandle({ left: 0, top: 0 });
    document.body.append(handle);

    expect(getDragHandleShift(handle)).toEqual({ x: 0, y: 0 });
  });

  it('cancels the offset of a container that became its origin', () => {
    const handle = createHandle({ left: 153, top: 113 });
    document.body.append(handle);

    expect(getDragHandleShift(handle)).toEqual({ x: -153, y: -113 });
  });

  it('does not count a transformed dialog twice', () => {
    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    dialog.style.transform = 'translateX(10px)';
    dialog.getBoundingClientRect = () => new DOMRect(100, 50, 600, 400);
    const handle = createHandle({ left: 100, top: 50 });
    dialog.append(handle);
    document.body.append(dialog);

    expect(getDragHandleShift(handle)).toEqual({ x: 0, y: 0 });
  });
});

/** View whose closest text block has its first line between two ordinates. */
const createView = (
  firstLine: { top: number; bottom: number },
  isTextblock = true
) =>
  ({
    state: {
      doc: { resolve: () => ({ parent: { isTextblock }, start: () => 1 }) },
    },
    posAtCoords: () => ({ pos: 1, inside: 0 }),
    coordsAtPos: () => ({ ...firstLine, left: 0, right: 0 }),
  }) as unknown as Parameters<typeof getFirstLineShift>[0];

describe('getFirstLineShift', () => {
  const handleRect = { top: 100, height: 24 };

  it('centers the handle on the first line of the text', () => {
    const view = createView({ top: 105, bottom: 125 });

    expect(getFirstLineShift(view, handleRect, 0)).toBe(3);
  });

  it('ignores a line that is not beside the handle', () => {
    const view = createView({ top: 140, bottom: 160 });

    expect(getFirstLineShift(view, handleRect, 0)).toBe(0);
  });

  it('ignores a block without text', () => {
    const view = createView({ top: 105, bottom: 125 }, false);

    expect(getFirstLineShift(view, handleRect, 0)).toBe(0);
  });
});
