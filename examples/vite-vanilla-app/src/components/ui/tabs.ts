import { defineAction } from './dom';
import { type HtmlValue, html, type SafeHtml } from './html';
import { type SegmentedOption, segmentedControl } from './segmentedControl';

/**
 * Tabs whose panels are all in the HTML: inactive panels are only `hidden`,
 * so crawlers and AI agents read every tab. A click toggles `hidden` in place,
 * and the choice is kept for the next render of the page (locale switch).
 */
const selectedTabs = new Map<string, string>();

/** The selected tab of a group, or `defaultValue` before any click. */
export const getSelectedTab = <Value extends string>(
  tabGroup: string,
  values: readonly Value[],
  defaultValue: Value
): Value =>
  values.find((value) => value === selectedTabs.get(tabGroup)) ?? defaultValue;

const SELECT_TAB_ACTION = defineAction('tabs:select', (button) => {
  const { tabGroup, value } = button.dataset;

  if (!tabGroup || value === undefined) return;

  selectedTabs.set(tabGroup, value);

  for (const groupButton of document.querySelectorAll<HTMLElement>(
    `[data-tab-group="${tabGroup}"]`
  )) {
    groupButton.setAttribute(
      'aria-pressed',
      String(groupButton.dataset.value === value)
    );
  }

  for (const tabPanelElement of document.querySelectorAll<HTMLElement>(
    `[data-tab-panel="${tabGroup}"]`
  )) {
    tabPanelElement.hidden = tabPanelElement.dataset.tabValue !== value;
  }
});

type TabSwitchOptions<Value extends string> = {
  tabGroup: string;
  /** Accessible name of the switch. */
  label: string;
  options: readonly SegmentedOption<Value>[];
  defaultValue: Value;
  appearance?: 'boxed' | 'bare';
  className?: string;
};

/** The segmented control of a tab group. */
export const tabSwitch = <Value extends string>({
  tabGroup,
  label,
  options,
  defaultValue,
  appearance,
  className,
}: TabSwitchOptions<Value>): SafeHtml =>
  segmentedControl({
    label,
    options,
    value: getSelectedTab(
      tabGroup,
      options.map((option) => option.value),
      defaultValue
    ),
    action: SELECT_TAB_ACTION,
    tabGroup,
    appearance,
    className,
  });

type TabPanelOptions = {
  tabGroup: string;
  value: string;
  isActive: boolean;
  className?: string;
  content: HtmlValue;
};

/** One panel of a tab group, `hidden` when inactive. */
export const tabPanel = ({
  tabGroup,
  value,
  isActive,
  className,
  content,
}: TabPanelOptions): SafeHtml =>
  html`<div
    data-tab-panel="${tabGroup}"
    data-tab-value="${value}"
    ${isActive ? '' : html` hidden`}
    class="${className}"
  >
    ${content}
  </div>`;
