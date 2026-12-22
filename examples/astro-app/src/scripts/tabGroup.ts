/**
 * `<tab-group>`: buttons (`[data-tab]`) that show one panel
 * (`[data-tab-panel]`) and hide the others. Every panel is in the HTML and
 * the inactive ones are only `hidden`, so crawlers and AI agents read every
 * tab. A nested group (the files of the Code tab) drives only its own tabs.
 */
class TabGroup extends HTMLElement {
  /** The tab and its source file survive swaps of the localized page. */
  private static selectedTabs = new Map<string, string>();

  private get groupKey(): string {
    const card = this.closest('section')?.id;
    return this.parentElement?.closest('tab-group')
      ? `${card}-file`
      : String(card);
  }

  connectedCallback(): void {
    const selectedTab = TabGroup.selectedTabs.get(this.groupKey);
    if (selectedTab) this.selectTab(selectedTab);
    this.addEventListener('click', this.handleClick);
  }

  disconnectedCallback(): void {
    this.removeEventListener('click', this.handleClick);
  }

  /** Elements of this group, not of a group nested in it. */
  private getOwnElements(selector: string): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>(selector)].filter(
      (element) => element.closest('tab-group') === this
    );
  }

  private handleClick = (event: MouseEvent): void => {
    const tab =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-tab]')
        : null;

    if (!tab || tab.closest('tab-group') !== this) return;

    this.selectTab(tab.dataset.tab);
  };

  /** Presses the tab named `tabName` and shows its panel. */
  selectTab(tabName: string | undefined): void {
    if (!tabName) return;
    TabGroup.selectedTabs.set(this.groupKey, tabName);
    for (const tab of this.getOwnElements('[data-tab]')) {
      tab.setAttribute('aria-pressed', String(tab.dataset.tab === tabName));
    }

    for (const panel of this.getOwnElements('[data-tab-panel]')) {
      panel.hidden = panel.dataset.tabPanel !== tabName;
    }
  }
}

if (!customElements.get('tab-group')) {
  customElements.define('tab-group', TabGroup);
}
