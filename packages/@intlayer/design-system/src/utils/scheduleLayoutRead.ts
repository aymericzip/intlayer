import { scheduleFrameTask } from './scheduleFrameTask';

type LayoutRead = () => void;

const pendingReads = new Set<LayoutRead>();
let cancelScheduledDelivery: (() => void) | null = null;

const runPendingReads = () => {
  const reads = [...pendingReads];
  pendingReads.clear();

  for (const read of reads) read();
};

/**
 * Asks for a callback right after the layout of the current frame. Observing an
 * element always reports its size once, at that point of the frame.
 */
const deliverAfterLayout = () => {
  cancelScheduledDelivery = null;

  if (typeof ResizeObserver === 'undefined') {
    runPendingReads();
    return;
  }

  const layoutObserver = new ResizeObserver(() => {
    layoutObserver.disconnect();
    runPendingReads();
  });

  layoutObserver.observe(document.documentElement);
};

/**
 * Queues a geometry read, run right after the browser laid out the next frame.
 *
 * `scheduleFrameTask` runs before the layout of its frame, so the first read
 * there forces it whenever the page changed since the previous frame. Reads
 * queued here find an up to date layout. Do not write styles from the task:
 * the reads that follow it would force a layout again.
 *
 * @param read - The measurement to run. Queuing the same function twice before
 * it runs schedules it once.
 * @returns A function cancelling the read.
 *
 * @example
 * const cancelRead = scheduleLayoutRead(() => setWidth(element.offsetWidth));
 */
export const scheduleLayoutRead = (read: LayoutRead): (() => void) => {
  if (typeof requestAnimationFrame === 'undefined') return () => {};

  pendingReads.add(read);
  cancelScheduledDelivery ??= scheduleFrameTask(deliverAfterLayout);

  return () => {
    pendingReads.delete(read);

    if (pendingReads.size === 0) {
      cancelScheduledDelivery?.();
      cancelScheduledDelivery = null;
    }
  };
};
