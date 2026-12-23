import {
  clientEntry,
  Frame,
  type Handle,
  on,
  type RemixNode,
} from 'remix/component';
import { cn } from '../../../components/ui/public/cn';
import { SegmentedControl } from '../../../components/ui/public/SegmentedControl';
import {
  type ContentNodesState,
  DEFAULT_CONTENT_NODES_STATE,
  GENDERS,
  type Gender,
  MAX_COUNT,
  POST_STATUSES,
  type PostStatus,
  toSearchParams,
} from './contentNodesState';

type ContentNodesPlaygroundProps = {
  /** Localized URL of the results fragment. */
  resultsUrl: string;
  labels: {
    count: string;
    decrement: string;
    increment: string;
    name: string;
    online: string;
    gender: string;
    status: string;
    genders: Record<Gender, string>;
  };
};

const Control =
  (handle: Handle<{ label: string; children?: RemixNode }>) => () => (
    <div class="flex flex-col gap-1.5">
      <span class="text-xs text-neutral">{handle.props.label}</span>
      {handle.props.children}
    </div>
  );

const STEPPER_BUTTON_CLASS_NAME =
  'grid size-8 cursor-pointer place-items-center rounded-lg border border-border transition-colors hover:bg-card-hover disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Playground of the content nodes: the controls live in the browser, the
 * results are rendered by the server. Each change moves the `<Frame>` to the
 * URL of the new values, and Remix swaps in the HTML of that route.
 */
export const ContentNodesPlayground = clientEntry(
  import.meta.url,
  function ContentNodesPlayground(handle: Handle<ContentNodesPlaygroundProps>) {
    let state: ContentNodesState = DEFAULT_CONTENT_NODES_STATE;

    const setState = (changes: Partial<ContentNodesState>) => {
      state = { ...state, ...changes };
      void handle.update();
    };

    return () => {
      const { labels, resultsUrl } = handle.props;

      return (
        <div class="grid gap-6 lg:grid-cols-[18rem_1fr]">
          <div class="flex h-fit flex-col gap-5 rounded-xl border border-border bg-card p-4 lg:sticky lg:top-24">
            <Control label={labels.count}>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  aria-label={labels.decrement}
                  disabled={state.count === 0}
                  mix={on('click', () => setState({ count: state.count - 1 }))}
                  class={STEPPER_BUTTON_CLASS_NAME}
                >
                  −
                </button>
                <input
                  type="range"
                  min={0}
                  max={MAX_COUNT}
                  value={String(state.count)}
                  aria-label={labels.count}
                  mix={on('input', (event) =>
                    setState({ count: Number(event.currentTarget.value) })
                  )}
                  class="flex-1 accent-(--accent)"
                />
                <button
                  type="button"
                  aria-label={labels.increment}
                  disabled={state.count === MAX_COUNT}
                  mix={on('click', () => setState({ count: state.count + 1 }))}
                  class={STEPPER_BUTTON_CLASS_NAME}
                >
                  +
                </button>
                <span class="w-6 text-end font-mono text-sm">
                  {state.count}
                </span>
              </div>
            </Control>

            <Control label={labels.name}>
              <input
                type="text"
                value={state.name}
                aria-label={labels.name}
                mix={on('input', (event) =>
                  setState({ name: event.currentTarget.value })
                )}
                class="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
              />
            </Control>

            <Control label={labels.online}>
              <button
                type="button"
                role="switch"
                aria-checked={state.isOnline}
                aria-label={labels.online}
                mix={on('click', () => setState({ isOnline: !state.isOnline }))}
                class={cn(
                  'relative h-6 w-11 cursor-pointer rounded-full transition-colors',
                  state.isOnline ? 'bg-accent' : 'bg-border'
                )}
              >
                <span
                  class={cn(
                    'absolute top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start]',
                    state.isOnline ? 'inset-s-5.5' : 'inset-s-0.5'
                  )}
                />
              </button>
            </Control>

            <Control label={labels.gender}>
              <SegmentedControl
                label={labels.gender}
                value={state.gender}
                onChange={(gender: Gender) => setState({ gender })}
                options={GENDERS.map((gender) => ({
                  value: gender,
                  label: labels.genders[gender],
                }))}
              />
            </Control>

            <Control label={labels.status}>
              <SegmentedControl
                label={labels.status}
                value={state.status}
                onChange={(status: PostStatus) => setState({ status })}
                options={POST_STATUSES.map((status) => ({
                  value: status,
                  label: status,
                }))}
              />
            </Control>
          </div>

          <Frame
            name="content-nodes"
            src={`${resultsUrl}?${toSearchParams(state)}`}
          />
        </div>
      );
    };
  }
);
