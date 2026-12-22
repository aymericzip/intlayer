import { clientEntry, Frame, type Handle, on } from 'remix/component';
import { DEFAULT_COMPAT_COUNT, toSearchParams } from './compatState';

type CompatPlaygroundProps = {
  /** Localized URL of the rows fragment. */
  rowsUrl: string;
  /** What the i18next API of the card shows, next to the counter. */
  description: string;
  labels: {
    counter: string;
    decrement: string;
    increment: string;
  };
};

const STEPPER_BUTTON_CLASS_NAME =
  'size-7 cursor-pointer rounded-md font-mono text-sm text-neutral transition-colors hover:bg-foreground/10 hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

/**
 * The counter lives in the browser; the server reads the messages with
 * i18next in the locale of the request. Each click moves the `<Frame>` to the
 * URL of the new count.
 */
export const CompatPlayground = clientEntry(
  import.meta.url,
  function CompatPlayground(handle: Handle<CompatPlaygroundProps>) {
    let count = DEFAULT_COMPAT_COUNT;

    const setCount = (nextCount: number) => {
      count = Math.max(0, nextCount);
      void handle.update();
    };

    return () => {
      const { labels, rowsUrl, description } = handle.props;

      return (
        <div class="flex flex-col gap-5">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <p class="max-w-2xl text-sm leading-relaxed text-neutral">
              {description}
            </p>
            <div class="flex items-center gap-2 text-sm">
              <span class="text-neutral">{labels.counter}</span>
              <div class="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1">
                <button
                  type="button"
                  aria-label={labels.decrement}
                  disabled={count === 0}
                  mix={on('click', () => setCount(count - 1))}
                  class={STEPPER_BUTTON_CLASS_NAME}
                >
                  −
                </button>
                <output
                  aria-live="polite"
                  class="w-8 text-center font-mono tabular-nums"
                >
                  {count}
                </output>
                <button
                  type="button"
                  aria-label={labels.increment}
                  mix={on('click', () => setCount(count + 1))}
                  class={STEPPER_BUTTON_CLASS_NAME}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <Frame name="compat" src={`${rowsUrl}?${toSearchParams(count)}`} />
        </div>
      );
    };
  }
);
