import { clientEntry, type Handle } from 'remix/component';
import { type SegmentedOption, SegmentedControl } from './SegmentedControl';

type TabControlProps = {
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentedOption<string>[];
  defaultValue: string;
  /** Prefix of the panel ids: the panel of `code` is `${panelIdPrefix}-code`. */
  panelIdPrefix: string;
  class?: string;
};

/** Id of the panel a tab shows, shared with `TabPanel` on the server. */
export const getTabPanelId = (panelIdPrefix: string, value: string): string =>
  `${panelIdPrefix}-${value}`;

/**
 * The buttons of a tab group. The panels stay server-rendered `TabPanel`s,
 * all in the HTML: this entry only flips their `hidden` attribute, so their
 * content is not serialized a second time into the props of the page.
 */
export const TabControl = clientEntry(
  import.meta.url,
  function TabControl(handle: Handle<TabControlProps>) {
    let selectedValue = handle.props.defaultValue;

    const select = (value: string) => {
      selectedValue = value;

      for (const option of handle.props.options) {
        document
          .getElementById(
            getTabPanelId(handle.props.panelIdPrefix, option.value)
          )
          ?.toggleAttribute('hidden', option.value !== value);
      }
      void handle.update();
    };

    return () => (
      <SegmentedControl
        label={handle.props.label}
        options={handle.props.options}
        value={selectedValue}
        onChange={select}
        class={handle.props.class}
      />
    );
  }
);
