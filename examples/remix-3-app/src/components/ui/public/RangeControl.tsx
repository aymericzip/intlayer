import { clientEntry, type Handle, on } from 'remix/component';
import { getTabPanelId } from './TabControl';

type RangeControlProps = {
  label: string;
  min: number;
  max: number;
  defaultValue: number;
  /** Prefix of the panels, one per value: `${panelIdPrefix}-2` for 2. */
  panelIdPrefix: string;
};

/**
 * A slider over server-rendered panels, one per value: moving it shows the
 * panel of its value, as `TabControl` does for buttons.
 */
export const RangeControl = clientEntry(
  import.meta.url,
  function RangeControl(handle: Handle<RangeControlProps>) {
    let selectedValue = handle.props.defaultValue;

    const select = (value: number) => {
      selectedValue = value;

      for (
        let panelValue = handle.props.min;
        panelValue <= handle.props.max;
        panelValue++
      ) {
        document
          .getElementById(
            getTabPanelId(handle.props.panelIdPrefix, String(panelValue))
          )
          ?.toggleAttribute('hidden', panelValue !== value);
      }
      void handle.update();
    };

    return () => (
      <label class="flex items-center gap-2 text-xs text-neutral">
        {handle.props.label}
        <input
          type="range"
          min={handle.props.min}
          max={handle.props.max}
          value={String(selectedValue)}
          mix={on('input', (event) =>
            select(Number(event.currentTarget.value))
          )}
          class="w-20 accent-(--accent)"
        />
      </label>
    );
  }
);
