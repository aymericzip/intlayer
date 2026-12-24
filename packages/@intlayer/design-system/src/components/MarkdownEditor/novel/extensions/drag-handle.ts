import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import GlobalDragHandle from 'tiptap-extension-global-drag-handle';

/** Distance to move the handle by, in pixels. */
type HandleShift = { x: number; y: number };

/**
 * Shift that brings the handle back beside its block.
 *
 * The handle is `position: fixed` with viewport coordinates, but an ancestor
 * with a blur, a filter or a transform becomes its origin. The base extension
 * only accounts for a transformed dialog.
 */
export const getDragHandleShift = (handle: HTMLElement): HandleShift => {
  const { translate } = handle.style;
  handle.style.translate = 'none';
  const handleRect = handle.getBoundingClientRect();
  handle.style.translate = translate;

  const dialog = handle.closest('[role="dialog"]');
  const dialogRect =
    dialog && window.getComputedStyle(dialog).transform !== 'none'
      ? dialog.getBoundingClientRect()
      : { left: 0, top: 0 };

  return {
    x: Number.parseFloat(handle.style.left) + dialogRect.left - handleRect.left,
    y: Number.parseFloat(handle.style.top) + dialogRect.top - handleRect.top,
  };
};

/** Horizontal distance from the pointer to the block it targets, in pixels. */
const POINTER_TO_BLOCK_OFFSET = 70;

/**
 * Vertical shift that centers the handle on the first line of its block.
 *
 * The base extension reads the line height of the block itself, which differs
 * from the one of its text in a list item, a quote or a code block.
 */
export const getFirstLineShift = (
  view: Pick<EditorView, 'state' | 'posAtCoords' | 'coordsAtPos'>,
  handleRect: Pick<DOMRect, 'top' | 'height'>,
  pointerX: number
): number => {
  const handleCenter = handleRect.top + handleRect.height / 2;
  const position = view.posAtCoords({
    left: pointerX + POINTER_TO_BLOCK_OFFSET,
    top: handleCenter,
  });
  if (!position) return 0;

  const resolvedPosition = view.state.doc.resolve(position.pos);
  if (!resolvedPosition.parent.isTextblock) return 0;

  const firstLine = view.coordsAtPos(resolvedPosition.start(), 1);
  // Beside an image or a divider, the closest text belongs to another block
  if (handleCenter < firstLine.top || handleCenter > firstLine.bottom) return 0;

  return (firstLine.top + firstLine.bottom) / 2 - handleCenter;
};

/** Drag handle that stays beside its block inside any container. */
export const DragHandle = GlobalDragHandle.extend({
  addProseMirrorPlugins() {
    return [
      ...(this.parent?.() ?? []),
      // Runs after the base plugin, which has just placed the handle
      new Plugin({
        key: new PluginKey('dragHandleShift'),
        props: {
          handleDOMEvents: {
            mousemove: (view, event) => {
              const handle = view.dom.parentElement?.querySelector<HTMLElement>(
                ':scope > .drag-handle'
              );
              if (!handle?.style.left) return false;

              const { x, y } = getDragHandleShift(handle);
              handle.style.translate = `${x}px ${y}px`;

              const lineShift = getFirstLineShift(
                view,
                handle.getBoundingClientRect(),
                event.clientX
              );
              handle.style.translate = `${x}px ${y + lineShift}px`;
              return false;
            },
          },
        },
      }),
    ];
  },
});
