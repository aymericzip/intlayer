import { defineAction } from './dom';
import { cn, type HtmlValue, html, type SafeHtml } from './html';

/** One choice of a segmented control. */
export type SegmentedOption<Value extends string> = {
  value: Value;
  label: HtmlValue;
};

type SegmentedControlOptions<Value extends string> = {
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  /** Action run on click, with the button: its `data-value` is the choice. */
  action: string;
  /** Tab group the buttons switch, for `tabPanel`. */
  tabGroup?: string;
  /** `bare` drops the frame, for the file tabs of a code viewer. */
  appearance?: 'boxed' | 'bare';
  className?: string;
};

const CONTAINER_CLASS_NAMES = {
  boxed:
    'inline-flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1',
  bare: 'flex gap-1',
} as const;

/** A row of mutually exclusive toggle buttons. */
export const segmentedControl = <Value extends string>({
  label,
  options,
  value,
  action,
  tabGroup,
  appearance = 'boxed',
  className,
}: SegmentedControlOptions<Value>): SafeHtml =>
  html`<fieldset
    aria-label="${label}"
    class="${cn(CONTAINER_CLASS_NAMES[appearance], className)}"
  >
    ${options.map(
      (option) =>
        html`<button
          type="button"
          aria-pressed="${option.value === value}"
          data-click="${action}"
          data-value="${option.value}"
          data-tab-group="${tabGroup}"
          class="h-7 cursor-pointer rounded-md px-3 text-xs font-medium text-neutral transition-colors hover:text-foreground aria-pressed:bg-foreground/10 aria-pressed:text-foreground"
        >
          ${option.label}
        </button>`
    )}
  </fieldset>`;

/** Marks `button` as the pressed one of its segmented control. */
const pressButton = (button: HTMLElement): void => {
  for (const groupButton of button.parentElement?.children ?? []) {
    groupButton.setAttribute('aria-pressed', String(groupButton === button));
  }
};

/**
 * Registers an action whose button names one of `values` in `data-value`,
 * such as the buttons of a segmented control, and presses that button.
 */
export const defineChoiceAction = <Value extends string>(
  name: string,
  values: readonly Value[],
  onSelect: (value: Value, element: HTMLElement) => void
): string =>
  defineAction(name, (element) => {
    const selectedValue = values.find(
      (value) => value === element.dataset.value
    );

    if (selectedValue === undefined) return;

    pressButton(element);
    onSelect(selectedValue, element);
  });
