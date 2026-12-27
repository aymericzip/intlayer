---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Guida completa per tradurre la tua applicazione"
description: "Configura Intlayer in Remix 3: rilevamento della locale nel middleware del router, handler e viste tradotti, URL localizzati."
keywords:
  - Internazionalizzazione
  - Documentazione
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Standard Web
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Aggiungere i link localizzati: `localizeHref`, `localize(redirect)` e il runtime JSX di `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Utilizzo del middleware e degli hook di remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Documentazione iniziale per Remix 3"
author: aymericzip
---

# Traduci il tuo sito web Remix 3 usando Intlayer

Configura l'i18n in un'applicazione **Remix 3** con **Intlayer**: routing per locale, dichiarazioni di contenuto type-safe e componenti JSX renderizzati lato server, su Node.js, Bun, Deno e Cloudflare Workers.

## Cos'è Remix 3?

**Remix 3** è un **framework web componibile, indipendente dal runtime e costruito interamente sugli standard web**. Non è legato a un bundler né a un'API server proprietaria ed è distribuito in pacchetti con un unico scopo:

- **`remix/fetch-router`** (o `remix/router`): Routing leggero e conforme agli standard basato sulle Fetch API (`Request` e `Response`).
- **`remix/component`**: Un modello di componenti JSX (`jsxImportSource: "remix/component"`). Un componente è una funzione di setup che restituisce una funzione di render, simile a React ma con lo stato gestito in semplici closure JavaScript.
- **`remix/middleware/render`**: Installa `context.render(<Page />)` su ogni richiesta, trasmettendo l'albero JSX in una `Response` HTML.
- **`remix/node-fetch-server`**: Adattatori server per Node.js, con supporto nativo per Bun, Deno e runtime edge.
- **`remix/cookie`**: Parsing e serializzazione di cookie crittograficamente sicuri.

**`remix-intlayer`** aggiunge un middleware di locale e gli hook `useIntlayer` / `useDictionary` / `useLocale` di `react-intlayer`, associati al contesto di richiesta di Remix. Con **Intlayer** ottieni sicurezza in fase di compilazione, traduzioni automatizzate con IA, rendering lato server a zero overhead e routing delle locali.

## Sommario

<TOC/>

## Perché scegliere Intlayer rispetto alle alternative?

Rispetto a `i18next` o a loader di traduzione personalizzati, Intlayer offre:

<AccordionGroup>
<Accordion header="Copertura completa di Remix 3 e degli standard web">

`remix-intlayer` si collega al router Fetch di Remix 3 come middleware basato sugli standard web (`Request`, `Response`, `Headers`, `URL`). Legge la locale dal percorso dell'URL, dai cookie o dall'header `Accept-Language` e la espone a handler, viste e componenti `remix/component`, senza doverla passare in giro e senza vincolarti a un runtime.

</Accordion>
<Accordion header="Dichiarazioni di contenuto con sicurezza dei tipi">

Niente chiavi JSON libere né crash a runtime per chiavi mancanti. TypeScript controlla ogni locale dichiarata e ti avvisa in fase di build quando una traduzione manca o non è valida.

![Errore TypeScript in home.content.ts: manca la traduzione en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Zero overhead di bundle sul server">

Remix 3 renderizza il JSX sul server e invia l'HTML in streaming, quindi nell'output arriva solo il testo della locale richiesta. Non servono bundle di idratazione o cataloghi di traduzioni, a meno che un componente non sia marcato come `clientEntry`.

</Accordion>
<Accordion header="Pronto per agenti IA e automazione">

Le dichiarazioni di contenuto (`.content.ts`) stanno accanto alla logica delle rotte, riducendo il contesto richiesto da un Large Language Model (LLM). `intlayer fill` e `intlayer test` automatizzano le traduzioni in CI/CD, al costo del tuo provider di IA.

</Accordion>
<Accordion header="Editor visivo e Intlayer Studio">

L'[Editor Visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) self-hosted e [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) consentono a redattori non tecnici, traduttori e copywriter di aggiornare i contenuti senza ridistribuire il codice.

![Editor visuale: un testo selezionato nell'app, con i suoi valori in inglese, francese e spagnolo in un pannello laterale](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Editor Visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Guida passo dopo passo

<Tabs defaultTab="code">
  <Tab label="Codice" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Come internazionalizzare la tua applicazione con Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Template Remix 3 Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Consulta il [Modello di Applicazione](https://github.com/aymericzip/intlayer-remix-3-template) su GitHub.

<Steps>
<Step number={1} title="Installare le dipendenze">

Installa `intlayer`, `remix-intlayer` e `remix` (versione 3) utilizzando il tuo gestore di pacchetti preferito:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: Motore principale di internazionalizzazione per la gestione della configurazione, la dichiarazione dei dizionari (`t()`, `Dictionary`), gli strumenti CLI e l'interprete a runtime.
- **`remix-intlayer`**: L'integrazione con Remix 3: il middleware router `intlayer()` che risolve la locale di ogni richiesta, e gli hook `useIntlayer`, `useDictionary` e `useLocale` che la leggono in qualunque punto successivo.
- **`remix`**: Il pacchetto unificato del framework Remix 3 che esporta `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` e `remix/node-fetch-server`.

</Step>
<Step number={2} title="Configurare Intlayer">

### Architettura

`intlayer()` è registrato in `createRouter()` prima di `render()`. Rimuove il prefisso della locale prima del matching del router, quindi `src/routes.ts` dichiara ogni rotta una sola volta, senza segmento `:locale`. Il resto della richiesta viene eseguito in un ambito `AsyncLocalStorage`, così `useIntlayer` / `useLocale` leggono la locale senza argomenti. Le dichiarazioni di contenuto stanno accanto alle viste in `src/`:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Configurazione

Crea un file `intlayer.config.ts` nella radice del progetto per dichiarare le lingue supportate e le impostazioni di internazionalizzazione:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.ITALIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.ITALIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.ITALIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Per ulteriori opzioni di configurazione, consulta la [documentazione di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

- [documentazione di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

</Step>
<Step number={3} title="Dichiarare i contenuti multilingue">

Dichiara i tuoi contenuti localizzati in un file `.content.ts`:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      it: "Benvenuto su Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      it: "Un'applicazione componibile basata su standard web con i18n nativa.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      it: "Cambia lingua:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer supporta anche i formati JSON, YAML e CommonJS. Vedi la [Documentazione sulla Dichiarazione dei Contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md).

- [Documentazione sulla Dichiarazione dei Contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)

![F12 su useIntlayer in Home.tsx apre il file di contenuto home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Compilare i dizionari Intlayer">

Compila le definizioni dei dizionari per generare i tipi TypeScript e i registri di runtime:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

Ciò compila i tuoi contenuti nella directory degli artefatti `.intlayer`, offrendo completamento automatico completo in TypeScript e un rapido recupero dei dizionari.

</Step>
<Step number={5} title="Aggiungere il middleware Intlayer">

Remix 3 fornisce una pipeline di middleware componibile tramite `createRouter({ middleware: [...] })`.

`remix-intlayer` fornisce il middleware `intlayer()`, l'equivalente Remix dei proxy di `next-intlayer` e `vite-intlayer`. Per ogni richiesta in entrata:

1. **Instrada la locale**, secondo `routing.mode` (`prefix-no-default` per impostazione predefinita). Un URL senza prefisso di locale viene reindirizzato all'URL localizzato della locale rilevata (il cookie di storage `INTLAYER_LOCALE` o l'header personalizzato `x-intlayer-locale`, poi la negoziazione standard `Accept-Language`, poi la tua `defaultLocale`), a meno che quella locale non richieda prefisso. Un URL con prefisso come `/fr/about` è servito **dalla rotta `/about`** in francese, `/en/about` viene reindirizzato a `/about` e le regole `routing.rewrite` si applicano nei due sensi (`/fr/about` → `/fr/a-propos`). In modalità `search-params`, l'URL porta la locale come `?locale=`. Gli asset statici e, con `routing.domains`, i domini per locale sono gestiti come nelle altre integrazioni.
2. **Risolve la locale** nel contesto di richiesta di Remix, come `context.intlayer` (o `context.get(Intlayer)`), con `locale`, `defaultLocale` e `availableLocales`.
3. **Mantiene la locale** tramite il cookie / header configurato, così le richieste successive risolvono la stessa locale.

Le rotte sono quindi dichiarate una sola volta, senza segmento `:locale`, in ogni modalità di routing. Il resto della richiesta viene eseguito in un ambito `AsyncLocalStorage` associato al contesto di richiesta, così gli hook leggono la locale senza argomenti nei gestori di route, nelle viste e nei componenti `remix/component`:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// Ovunque a valle del middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` o `useIntlayer("faq", { item: 2 })` sovrascrivono la locale della richiesta per una singola chiamata, e `useDictionary(homeContent)` legge un dizionario importato anziché una chiave. Al di fuori di una richiesta, gli hook ricorrono alla locale predefinita.

> Il middleware prepara anche i dizionari Intlayer all'avvio del server, in modo che un `intlayer build` mancante non lasci il registro vuoto.

> Imposta `routing.enableProxy: false` in `intlayer.config.ts` per mantenere solo la risoluzione della locale e gestire il routing autonomamente. `intlayer({ ignore })` lascia invariate le richieste corrispondenti (un prefisso API, ad esempio), e `intlayer({ isDevServer })` controlla se la locale memorizzata guida i reindirizzamenti nella modalità automatica predefinita di `enableProxy`.

</Step>
<Step number={6} title="Definire route con sicurezza dei tipi">

Definisci le rotte dell'applicazione con `route()` di `remix/routes`. Dichiarale una sola volta, senza segmento di locale. Il middleware serve tutte le lingue a partire da esse:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` offre la generazione type-safe degli URL in tutta l'applicazione, e `getLocalizedPath` vi applica la modalità di routing:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Renderizzare pagine localizzate con JSX">

Remix 3 esegue il rendering dell'interfaccia utente con componenti JSX provenienti da `remix/component`. Un componente è una **funzione di setup** che riceve un `Handle` e restituisce una **funzione di render**. Il setup viene eseguito una sola volta per istanza, il render viene eseguito a ogni aggiornamento e le props vengono lette tramite `handle.props`.

Inizia con un guscio condiviso `Document` che imposta gli attributi `<html lang="..." dir="...">` dalla locale risolta dal middleware:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

Poi crea la pagina home. Legge il dizionario localizzato con `useIntlayer` e mostra un selettore di lingua a partire dalla prop `pathname`, che il router passa al passo 8:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> JSX in Remix non è React: `class` si scrive così com'è (`className` è comunque accettato) e i nuovi rendering vengono attivati esplicitamente con `handle.update()`. I valori interpolati vengono sottoposti a escape automaticamente. Gli hook Intlayer sono semplici funzioni che leggono l'ambito della richiesta, quindi possono essere chiamati sia dalla funzione di setup che da quella di rendering.

</Step>
<Step number={8} title="Collegare il router e il server">

Aggiungi il middleware `render()` di `remix/middleware/render` accanto al middleware di Intlayer. Installa `context.render(node, init)` su ogni richiesta, trasmettendo l'albero JSX in una `Response` HTML (anteponendo `<!DOCTYPE html>` e impostando l'header `Content-Type`):

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` accetta un `ResponseInit` opzionale come secondo argomento, ad es. `context.render(<NotFoundPage />, { status: 404 })`. La locale risolta rimane accessibile dall'handler come `context.intlayer.locale`, ad esempio per costruire una risposta `Response.json`.

Infine, esponi il router tramite un gestore `fetch` standard. Lo stesso router funziona su Node.js, Bun, Deno e Cloudflare Workers:

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Server in esecuzione su http://localhost:${PORT}`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Link Internazionalizzati" isOptional={true}>

Il middleware reindirizza `/about` verso `/fr/about` per i visitatori francesi. Punta direttamente all'URL localizzato: eviti il redirect e i motori di ricerca vedono l'URL giusto. Questo componente localizza il suo `href` per la locale della richiesta:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

I link esterni, i percorsi relativi (`#faq`, `../`) e i file (`/logo.png`) restano invariati.

<Tabs group="localized-link">
  <Tab label="Componente" value="component">

In un handler di route, localizza il redirect allo stesso modo. Con la funzione seguente, `localizedRedirect("/about")` reindirizza a `/fr/about`:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

In un handler di route, avvolgi `redirect` (`remix/response/redirect`) con `localize`: `localizedRedirect("/about")` reindirizza a `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Passa `locale` per reindirizzare verso un'altra lingua: `localize(redirect, { locale: "es" })("/about")` reindirizza a `/es/about`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Usa `remix-intlayer` come sorgente di import JSX al posto di `remix/component`: gli elementi `<a>` delle tue view vengono localizzati al render, senza `LocalizedLink`, e `<a href="/about">` porta a `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

Con il plugin, i link seguono la lingua della richiesta. Un link verso un'altra lingua, come in un selettore di lingua, la indica con `hreflang`: `<a href="/about" hreflang="es">` porta a `/es/about`. Per i redirect, usa `localize(redirect)` (scheda precedente).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Verificare e completare automaticamente le traduzioni">

Intlayer include una CLI per rilevare le traduzioni mancanti e completarle automaticamente tramite intelligenza artificiale:

```bash packageManager="npm"
# Verifica le traduzioni mancanti
npx intlayer test

# Completa le traduzioni mancanti con l'IA
npx intlayer fill
```

```bash packageManager="pnpm"
# Verifica le traduzioni mancanti
pnpm dlx intlayer test

# Completa le traduzioni mancanti con l'IA
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Verifica le traduzioni mancanti
yarn dlx intlayer test

# Completa le traduzioni mancanti con l'IA
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Verifica le traduzioni mancanti
bun x intlayer test

# Completa le traduzioni mancanti con l'IA
bun x intlayer fill
```

</Step>
</Steps>

## Configurazione TypeScript

Punta JSX al runtime `remix/component` e assicurati che il tuo `tsconfig.json` includa i tipi generati in `.intlayer`:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` è ciò che permette a `<HomePage />` di risolversi con il `createElement` di Remix anziché con quello di React.

## Conclusione

Remix 3 e Intlayer ti danno uno stack snello, completamente tipizzato, portabile tra runtime e basato su standard web aperti, dalle pagine marketing localizzate ai servizi distribuiti a livello globale e renderizzati all'edge.

## Domande frequenti

<FAQ>

<Question title="Come rilevo la lingua dell'utente in Remix 3?">

Registra `intlayer()` in `createRouter()`, prima di `render()`. Nella modalità di routing predefinita, usa prima il prefisso dell'URL. In sua assenza, legge la locale memorizzata (il cookie `INTLAYER_LOCALE` o l'header `x-intlayer-locale`), poi `Accept-Language`, poi la tua `defaultLocale`. Leggi il risultato con `useLocale()` in qualsiasi punto della richiesta, oppure come `context.intlayer.locale` in un handler.

</Question>

<Question title="Come aggiungo i tag hreflang a un'app Remix 3?">

Renderizza un `<link rel="alternate">` per locale nell'`<head>` del tuo componente document. `getMultilingualUrls` da `intlayer` restituisce l'URL localizzato di un path per ogni locale dichiarata:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Aggiungi a ogni URL il prefisso con l'origin del tuo sito, poiché i motori di ricerca si aspettano link `hreflang` assoluti.

</Question>

<Question title="Intlayer funziona con Remix 3 su Cloudflare Workers o Bun?">

Sì. `remix-intlayer` è un middleware del router Fetch, quindi lo stesso router gira su Node.js, Bun, Deno e Cloudflare Workers. Mantiene la locale della richiesta in `AsyncLocalStorage` di `node:async_hooks`. Su Cloudflare Workers, attiva il compatibility flag `nodejs_compat` nella configurazione di Wrangler perché questo modulo sia disponibile.

</Question>

</FAQ>
