import { ShowcaseApp } from './App';
import './index.css';
import { getLocaleOfPage } from './routing';
import { installShowcase } from './setup';

// The locale comes from the URL: `/` English, `/fr` French…
installShowcase(getLocaleOfPage());

// Defined last: the page renders once Intlayer is installed
customElements.define('showcase-app', ShowcaseApp);

// The compat adapters card and i18next load apart from the main chunk; the
// pre-render defines the element up front (`entry-server.ts`), and its
// pre-rendered markup stays shown until then (`preRenderedChildren.ts`)
void import('./features/compat/CompatDemo');
