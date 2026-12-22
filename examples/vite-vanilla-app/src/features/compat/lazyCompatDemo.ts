import { defineRegion } from '../../components/ui/dom';
import { html, type SafeHtml } from '../../components/ui/html';

type CompatDemoModule = typeof import('./compatDemo');

/** The demo and i18next, loaded apart from the main chunk. */
let compatDemoModule: CompatDemoModule | undefined;

/** Whether a render ran before the module loaded, so it shows nothing yet. */
let hasRenderedEmpty = false;

const demoRegion = defineRegion('compat-demo', () => {
  if (compatDemoModule) return compatDemoModule.renderCompatDemo();

  hasRenderedEmpty = true;

  return html``;
});

/**
 * Loads the demo module. The pre-render awaits it, so the HTML of every
 * locale holds the card; the browser loads it once the page is mounted.
 */
export const loadCompatDemo = async (): Promise<CompatDemoModule> => {
  compatDemoModule ??= await import('./compatDemo');

  return compatDemoModule;
};

/** The card, or an empty region until its module has loaded. */
export const renderCompatDemo = (): SafeHtml => demoRegion.render();

/**
 * Loads the module after the first render. The pre-rendered markup stays as
 * it is; a render that ran before the load (dev server, visual editor) gets
 * the card now.
 */
export const mountCompatDemo = (): void => {
  if (compatDemoModule) return;

  void loadCompatDemo().then(() => {
    if (hasRenderedEmpty) demoRegion.refresh();
  });
};
