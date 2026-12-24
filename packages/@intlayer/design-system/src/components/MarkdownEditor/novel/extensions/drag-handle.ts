import { Plugin, PluginKey } from '@tiptap/pm/state';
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
            mousemove: (view) => {
              const handle = view.dom.parentElement?.querySelector<HTMLElement>(
                ':scope > .drag-handle'
              );
              if (!handle?.style.left) return false;

              const { x, y } = getDragHandleShift(handle);
              handle.style.translate = `${x}px ${y}px`;
              return false;
            },
          },
        },
      }),
    ];
  },
});
