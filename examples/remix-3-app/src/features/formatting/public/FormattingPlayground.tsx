import { clientEntry, Frame, type Handle, on } from 'remix/component';
import { SegmentedControl } from '../../../components/ui/public/SegmentedControl';
import {
  DEFAULT_FORMATTING_STATE,
  FORMATTING_APIS,
  type FormattingApi,
  type FormattingState,
  toSearchParams,
} from './formattingState';

type FormattingPlaygroundProps = {
  /** Localized URL of the rows fragment. */
  rowsUrl: string;
  apiLabel: string;
  amountLabel: string;
  apiLabels: Record<FormattingApi, string>;
};

/**
 * The API and the amount live in the browser; the server formats the rows.
 * Each change moves the `<Frame>` to the URL of the new values.
 */
export const FormattingPlayground = clientEntry(
  import.meta.url,
  function FormattingPlayground(handle: Handle<FormattingPlaygroundProps>) {
    let state: FormattingState = DEFAULT_FORMATTING_STATE;

    const setState = (changes: Partial<FormattingState>) => {
      state = { ...state, ...changes };
      void handle.update();
    };

    return () => {
      const { apiLabel, amountLabel, apiLabels, rowsUrl } = handle.props;

      return (
        <div class="flex flex-col gap-5">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <SegmentedControl
              label={apiLabel}
              value={state.api}
              onChange={(api: FormattingApi) => setState({ api })}
              options={FORMATTING_APIS.map((api) => ({
                value: api,
                label: apiLabels[api],
              }))}
            />
            <label class="flex items-center gap-2 text-sm">
              <span class="text-neutral">{amountLabel}</span>
              <input
                type="number"
                dir="ltr"
                value={String(state.amount)}
                step={0.5}
                mix={on('input', (event) => {
                  const amount = event.currentTarget.valueAsNumber;

                  if (Number.isFinite(amount)) setState({ amount });
                })}
                class="w-32 rounded-lg border border-border bg-background px-3 py-1.5 font-mono outline-none focus:border-accent"
              />
            </label>
          </div>

          <Frame
            name="formatting"
            src={`${rowsUrl}?${toSearchParams(state)}`}
          />
        </div>
      );
    };
  }
);
