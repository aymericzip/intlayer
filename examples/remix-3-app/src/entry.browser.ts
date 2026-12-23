import { run } from 'remix/component';
import { defineHighlightedCode } from './components/ui/public/highlightedCode';

defineHighlightedCode();

/**
 * Hydrates the client entries of the page, then handles client navigation:
 * same-origin links fetch the next page and update the document in place.
 */
const app = run({
  async loadModule(moduleUrl, exportName) {
    const module = await import(moduleUrl);

    return module[exportName];
  },
});

app.addEventListener('error', (event) => {
  console.error(event.error);
});

await app.ready();
