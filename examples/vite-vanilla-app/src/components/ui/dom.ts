import { html, type SafeHtml } from './html';

/**
 * Behavior of the page, attached to the pre-rendered markup: one delegated
 * listener per event type dispatches to the actions named in the markup, so a
 * region rendered again keeps working without new listeners.
 *
 * ```html
 * <button data-click="nodes:increment">+</button>
 * <input data-input="nodes:name" />
 * ```
 */

/**
 * `false` while the build pre-renders the page in Node. Browser values
 * (storage, frame, flags of the visitor) are read only when it is `true`.
 */
export const isBrowser = typeof window !== 'undefined';

/** Events the page listens to, and the attribute naming their action. */
const ACTION_ATTRIBUTES = {
  click: 'data-click',
  input: 'data-input',
  change: 'data-change',
} as const;

type ActionEventType = keyof typeof ACTION_ATTRIBUTES;

/** Runs an action, with the element that names it. */
export type ActionHandler = (element: HTMLElement, event: Event) => void;

const actionHandlers = new Map<string, ActionHandler>();

/**
 * Registers an action and returns its name, for a `data-click`, `data-input`
 * or `data-change` attribute.
 */
export const defineAction = (name: string, handler: ActionHandler): string => {
  actionHandlers.set(name, handler);

  return name;
};

/** Dispatches the events of `root` to the actions named in its markup. */
export const listenToActions = (root: HTMLElement): void => {
  for (const [eventType, attribute] of Object.entries(ACTION_ATTRIBUTES) as [
    ActionEventType,
    string,
  ][]) {
    root.addEventListener(eventType, (event) => {
      const element =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(`[${attribute}]`)
          : null;
      const actionName = element?.getAttribute(attribute);

      if (element && actionName)
        actionHandlers.get(actionName)?.(element, event);
    });
  }
};

/** Called with every element whose content was just rendered. */
type RenderListener = (element: HTMLElement) => void;

const renderListeners = new Set<RenderListener>();

/**
 * Runs `listener` on every element rendered again, such as the highlighter
 * that colours the new code blocks.
 */
export const onRender = (listener: RenderListener): void => {
  renderListeners.add(listener);
};

/** Replaces the content of an element and notifies the render listeners. */
export const renderInto = (element: HTMLElement, content: SafeHtml): void => {
  element.innerHTML = content.__html;

  for (const listener of renderListeners) listener(element);
};

/** A part of the page rendered again on its own when its state changes. */
export type Region = {
  /** The region and its content, for the page markup. */
  render: () => SafeHtml;
  /** Renders the content again in the page, in every copy of the region. */
  refresh: () => void;
};

/** Regions refreshed so far: how to render each one, and its last markup. */
const refreshedRegions = new Map<
  string,
  { renderContent: () => SafeHtml; markup: string }
>();

/** Renders a region into every element marked with its name. */
const renderRegion = (regionId: string, content: SafeHtml): void => {
  for (const element of document.querySelectorAll<HTMLElement>(
    `[data-region="${regionId}"]`
  )) {
    renderInto(element, content);
  }
};

/**
 * Renders again the refreshed regions whose content changed since: a variant
 * or a collection item read for the first time is empty until it has loaded.
 */
export const refreshChangedRegions = (): void => {
  for (const [regionId, region] of refreshedRegions) {
    const content = region.renderContent();

    if (content.__html === region.markup) continue;

    region.markup = content.__html;
    renderRegion(regionId, content);
  }
};

type RegionOptions = {
  /** Classes of the region element. */
  className?: string;
  /** `span` for a region inside text. */
  tagName?: 'div' | 'span';
};

/**
 * Declares a region: an element marked `data-region` whose content comes from
 * `renderContent`. Inputs stay outside the regions they update, so typing in
 * them never loses the focus.
 *
 * @param regionId - Unique name of the region, such as `nodes-output`.
 * @param renderContent - Renders the content from the current state.
 */
export const defineRegion = (
  regionId: string,
  renderContent: () => SafeHtml,
  { className, tagName = 'div' }: RegionOptions = {}
): Region => ({
  render: () =>
    html`<${tagName}
      data-region="${regionId}"
      ${className ? html` class="${className}"` : ''}
      >${renderContent()}</${tagName}
    >`,
  refresh: () => {
    if (!isBrowser) return;

    const content = renderContent();

    refreshedRegions.set(regionId, { renderContent, markup: content.__html });
    renderRegion(regionId, content);
  },
});
