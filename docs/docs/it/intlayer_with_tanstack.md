---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - Guida completa per tradurre la tua applicazione"
description: "Configura Intlayer in TanStack Start: parametro di locale nelle route, contenuti tradotti compatibili con SSR, metadati head localizzati, hreflang e sitemap."
keywords:
  - Internazionalizzazione
  - Documentazione
  - Intlayer
  - TanStack Start
  - React
  - i18n
  - TypeScript
  - Routing Locale
  - Sitemap
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Rispondere con un vero stato 404 ai prefissi e ai percorsi sconosciuti. Usare le regole di contenuto al posto di `contentDir` e `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Leggere i metadati con `await getIntlayer`, che sostituisce `getIntlayerAsync` (deprecato). Usare `localize` per i link e la navigazione localizzati"
  - version: 9.8.2
    date: 2026-11-17
    changes: "Mantenere le destinazioni relative e i reducer di params in LocalizedLink, ignorare i clic con tasti modificatori nel selettore di lingua"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Confrontare la risoluzione statica, dinamica e dinamica in cache dei dizionari di metadati nelle funzioni head delle rotte"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aggiornare l'uso dell'API useIntlayer di Solid all'accesso diretto alle proprietà"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Aggiungi comando init"
  - version: 7.4.0
    date: 2025-12-11
    changes: "Introduci validatePrefix e aggiungi il passaggio 14: Gestione delle pagine 404 con rotte localizzate."
  - version: 7.3.9
    date: 2025-12-05
    changes: "Aggiungi passaggio 13: Recupera la lingua locale nelle tue server action (Opzionale)"
  - version: 7.2.3
    date: 2025-11-18
    changes: "Aggiungi passaggio 13: Adatta Nitro"
  - version: 7.1.0
    date: 2025-11-17
    changes: "Risolto il prefisso predefinito aggiungendo la funzione getPrefix, l'uso di useLocalizedNavigate, LocaleSwitcher e LocalizedLink."
  - version: 6.5.2
    date: 2025-10-03
    changes: "Aggiorna doc"
  - version: 5.8.1
    date: 2025-09-09
    changes: "Aggiunto per TanStack Start"
author: aymericzip
---

# Traduci il tuo sito web TanStack Start usando Intlayer

## Sommario

<TOC/>

Aggiungi Intlayer a un'app TanStack Start: un URL per lingua (`/about`, `/fr/about`), pagine e metadati tradotti, un selettore di lingua e una sitemap localizzata.

## Perché Intlayer rispetto alle alternative?

Cosa fa Intlayer in modo diverso da `react-i18next`, `use-intl` e `paraglide`:

<AccordionGroup>
<Accordion header="Copertura completa TanStack Start">

Routing localizzato, cookie della locale, metadati tradotti, sitemap e caricamento dei contenuti per lingua funzionano con TanStack Start, inclusi server rendering e pre-rendering.

</Accordion>
<Accordion header="Dimensione del bundle">

Una pagina carica solo il contenuto usato dai suoi componenti, non un intero file JSON.

</Accordion>
<Accordion header="Manutenibilità">

Ogni funzionalità tiene il proprio contenuto nella propria cartella. Duplica o elimina la cartella, e le traduzioni la seguono. Il contenuto è tipizzato: una chiave sbagliata appare come errore di tipo.

</Accordion>
<Accordion header="Agente IA">

Il tuo agente trova un componente e il suo testo uno accanto all'altro, quindi gli serve meno contesto. La CLI rileva le traduzioni mancanti, e questi strumenti danno all'agente la documentazione e i comandi:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)

</Accordion>
<Accordion header="Automazione">

`intlayer fill` traduce il contenuto mancante, anche nella tua CI/CD, con l'LLM che preferisci: paghi solo il tuo provider di IA. Il compilatore estrae il testo dei tuoi componenti, e Intlayer Studio traduce in background:

- [piattaforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
<Accordion header="Prestazione">

File JSON di grandi dimensioni collegati ai componenti possono rallentare il caricamento e i re-render. Intlayer prepara il contenuto in fase di build.

</Accordion>
<Accordion header="Scalabilità con nessuno sviluppatore">

Traduttori e copywriter modificano il testo nell'editor visuale, che puoi ospitare tu stesso, o in Intlayer Studio. Il contenuto può stare nel tuo repository, in remoto o in entrambi.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Dimensione della libreria su TanStack Start (React), in gzip: 4,8 KiB per react-intlayer, 3,7 per lingui, 13,0 per use-intl e 20,0 per react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Misurato su TanStack Start ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)). Per un confronto funzione per funzione, vedi [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md).

## Guida Passo-Passo per Configurare Intlayer in un'Applicazione TanStack Start

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="La migliore soluzione i18n per TanStack Start? Scopri Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Codice" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Come Internazionalizzare la tua applicazione usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Vedi il [Template dell'Applicazione](https://github.com/aymericzip/intlayer-tanstack-start-template) su GitHub.

Parti da un'app TanStack Start esistente, oppure creane una con la [guida rapida di TanStack Start](https://tanstack.com/start/latest/docs/framework/react/quick-start).

<Steps>
<Step number={1} title="Configurazione rapida con `intlayer init`">

Esegui il comando `init` nella root del tuo progetto:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Rileva il tuo framework e il tuo package manager, poi:

- installa i pacchetti Intlayer per il tuo stack
- crea il file di configurazione `intlayer.config.ts`
- aggiunge i tipi di Intlayer a `tsconfig.json` e `.intlayer` a `.gitignore`
- aggiunge il plugin `intlayer()` a `vite.config.ts` e impedisce a TanStack Router di trattare i file `.content` come route
- avvolge il documento root con `IntlayerProvider`, spostando le tue route in `{-$locale}` quando la locale fa parte dell'URL
- registra i plugin Intlayer per lint e Prettier se il tuo progetto usa ESLint, oxlint o Prettier

Con `--interactive`, chiede anche come appare la locale nei tuoi URL e come dichiari i tuoi contenuti, poi ti permette di aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e Studio.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) per tutte le opzioni e i sottocomandi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, i passi da 2 a 4 sono già fatti: controlla i file generati e aggiungi le tue locale in `intlayer.config.ts`, poi prosegui con il passo 5.

</Step>
<Step number={2} title="Installare i pacchetti Intlayer">

Installa i pacchetti con il tuo package manager:

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Configurazione, [file di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md), traduzione e [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md).

- **react-intlayer**
  Il provider e gli hook per React.

- **vite-intlayer**
  Il plugin Vite, che rileva anche la lingua del visitatore e lo reindirizza.

</Step>
<Step number={3} title="Configurazione del tuo progetto">

### Architettura

Le route localizzate stanno sotto il segmento `{-$locale}`, così ogni lingua ha il proprio URL:

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Configurazione

Dichiara le lingue della tua app:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> Lo stesso file imposta la modalità di routing, gli URL tradotti, il nome del cookie e le altre opzioni:

- [documentazione di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

</Step>
<Step number={4} title="Integrare Intlayer nella tua Configurazione Vite">

Aggiungi il plugin `intlayer()`:

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});

export default config;
```

> Compila i tuoi file di contenuto e li osserva durante lo sviluppo.

</Step>
<Step number={5} title="Creare il Layout Root">

`useParams` legge la locale dell'URL, che imposta `lang` e `dir` su `<html>` e alimenta `IntlayerProvider`:

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Creare il Layout di Localizzazione">

Crea un layout che gestisca il prefisso di localizzazione ed esegua la validazione.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Non è una locale dichiarata (`/xx`, `/concept`): rispondere 404 sul posto, senza redirect
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> Qui, `{-$locale}` è un parametro dinamico della rotta che viene sostituito con la localizzazione corrente. Questa notazione rende lo slot opzionale, permettendogli di funzionare con modalità di routing come `'prefix-no-default'` ecc.

> Tieni presente che questo slot potrebbe causare problemi se utilizzi più segmenti dinamici nella stessa rotta (es. `/{-$locale}/other-path/$anotherDynamicPath/...`).
> Per la modalità `'prefix-all'`, potresti preferire passare allo slot `$locale`.
> Per la modalità `'no-prefix'` o `'search-params'`, puoi rimuovere completamente lo slot.

</Step>
<Step number={7} title="Dichiarare il Tuo Contenuto">

Crea e gestisci le tue dichiarazioni di contenuto per memorizzare le traduzioni:

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> Le tue dichiarazioni di contenuto possono essere definite ovunque nella tua applicazione: vengono letti tutti i file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` del progetto. Per limitare dove vengono cercati, usa le [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md).

> Per ulteriori dettagli, fai riferimento alla [documentazione sulla dichiarazione dei contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md).

- [documentazione sulla dichiarazione dei contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)

</Step>
<Step number={8} title="Creare Componenti e Hook Consapevoli della Localizzazione">

Scegli uno dei tre approcci: un piccolo componente (il più leggero), `localize()` (mantiene i tipi del router) o l'opzione `navigation` del plugin (nessun import da cambiare, per le app esistenti).

<Tabs group="localized-link">
  <Tab label="Componente" value="component">

Un componente che aggiunge il segmento `{-$locale}` e imposta il parametro `locale`:

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

Dal codice, localizza la destinazione allo stesso modo. Con l'hook seguente, `navigate({ to: "/about" })` porta a `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Avvolgi `Link` e `navigate` di TanStack Router con `localize` perché navighino nella lingua corrente:

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` mantiene i tipi di TanStack, e `prefix` permette a `to` di accettare le tue route con o senza il loro segmento `{-$locale}`: vengono suggeriti sia `to="/about"` sia `to="/{-$locale}/about"`, e una route sconosciuta è un errore di tipo. Intlayer aggiunge il prefisso e imposta il parametro `locale`: `/fr/about` in francese, `/about` nella lingua predefinita.

- Passa `locale` per puntare a un'altra lingua: `<LocalizedLink to="/about" locale="es" />` punta a `/es/about`, e `navigate({ to: "/about", locale: "es" })` ci porta.
- Un percorso calcolato a runtime, come il `to={pathWithoutLocale}` del selettore di lingua, viene accettato e localizzato.
- `prefix` è il segmento che contiene la lingua nelle tue route: `"$locale"` con un segmento obbligatorio (modalità `prefix-all`). Nelle modalità `no-prefix` e `search-params` viene ignorato: i percorsi restano invariati e `search-params` aggiunge `?locale=`.
- Con `prefix`, `params` e `search` non vengono verificati rispetto alla destinazione. Per mantenere i controlli di TanStack, usa `localize(Link)` senza `prefix` e scrivi il pattern della route: `to="/{-$locale}/about"`.
- Le destinazioni relative (`.`, `..`), gli altri siti e i file restano invariati.

> `localize` funziona con qualsiasi componente o hook di router (`Link` e `NavLink` di React Router, `Link` e `useRouter` di Next.js...) ed è presente in ogni pacchetto framework di Intlayer. Per localizzare in modo diverso, passa un mapper: `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`.

  </Tab>
  <Tab label="Plugin" value="plugin">

L'opzione `navigation` localizza `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) in fase di build, solo nel tuo codice: gli import restano invariati e `<Link to="/{-$locale}/about">` porta a `/fr/about`.

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
  ],
});
```

`prefix` è il segmento che contiene la lingua nelle tue route: `{-$locale}` in questa guida, `$locale` con un segmento obbligatorio (modalità `prefix-all`). All'avvio, Intlayer ti avvisa se le tue route non corrispondono a questo segmento o al tuo `routing.mode`.

Con il plugin, i link seguono la lingua corrente. Per un link verso un'altra lingua, come in un selettore di lingua, usa `localize()` e la sua prop `locale` (scheda precedente).

  </Tab>
</Tabs>

#### Quale approccio dovrei scegliere?

|                      | Componente                  | `localize()`                                                      | Plugin                                      |
| -------------------- | --------------------------- | ----------------------------------------------------------------- | ------------------------------------------- |
| Peso                 | il più leggero              | leggero overhead a runtime, bundle un po' più grande              | runtime leggero, collegato in fase di build |
| Tipizzazione         | rigorosa quanto i tuoi tipi | route verificate, `params` e `search` non verificati con `prefix` | `{-$locale}` obbligatorio in ogni `to`      |
| Personalizzazione    | totale, il codice è tuo     | tramite un mapper                                                 | solo opzioni del preset                     |
| Import da modificare | ogni `Link` e `useNavigate` | ogni `Link` e `useNavigate`                                       | nessuno                                     |
| Ideale per           | controllo totale            | codice pulito con i tipi di TanStack                              | migrare una codebase esistente              |

</Step>
<Step number={9} title="Utilizzare Intlayer nelle tue Pagine">

> Usa **`useIntlayer`** come impostazione predefinita: è il modo consigliato per leggere i contenuti nei componenti e il compilatore lo risolve sulla locale effettivamente renderizzata. Ricorri a `getIntlayer` solo al di fuori dell'albero React: l'`head` delle rotte, i loader e le server function.

Accedi ai tuoi dizionari di contenuti in tutta l'applicazione:

#### Pagina Home Localizzata

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> Se vuoi usare il tuo contenuto in un attributo `string`, come `alt`, `title`, `href`, `aria-label`, ecc., puoi usare il valore della funzione, come:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Per saperne di più sull'hook `useIntlayer`, consulta la [documentazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useIntlayer.md).

- [Documentazione Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Creare un Componente di Selezione delle Lingue">

Crea un componente per consentire agli utenti di cambiare lingua:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* Locale - ad es. FR */}
              {localeEl}
            </span>
            <span>
              {/* Lingua nella Locale corrente - ad es. Francese con la locale corrente impostata su Locales.ITALIAN */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* Lingua nella sua stessa Locale - ad es. Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Lingua in inglese - ad es. French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> Per saperne di più sull'hook `useLocale`, consulta la [documentazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useLocale.md).

- [Documentazione Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Gestione degli Attributi HTML">

Come nel passo 5, il componente radice legge la locale dall'URL e imposta `lang` e `dir` su `<html>`, sul server e sul client:

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="Aggiungi middleware">

Dalla v9, il plugin `intlayer()` include un proxy. Su un URL senza locale, legge il cookie della locale, poi le lingue del browser, e reindirizza alla lingua giusta. Usa `ignore` per non toccare le tue route API.

> Nota che per usare `intlayerProxy` in produzione, devi spostare il package `vite-intlayer` da `devDependencies` a `dependencies`.

> Per disattivarlo, imposta `routing.enableProxy` su `false` in `intlayer.config.ts`.

- [note di rilascio della v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

</Step>
<Step number={13} title="Internazionalizza i tuoi Metadati">

<Tabs>

<Tab label="Risoluzione statica" value="static">

`getIntlayer` si risolve sincronamente rispetto al dizionario **unito**, quello che contiene ogni locale dichiarata. `head` rimane sincrono e nulla viene atteso, ma l'intero dizionario multilingue viene inserito nel chunk di route inviato al browser.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // Il percorso per questa route

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Link canonico: punta alla pagina localizzata corrente
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: comunica a Google tutte le versioni localizzate
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: per gli utenti con lingue non corrispondenti
        // Definisci la locale di fallback predefinita (di solito la tua lingua principale)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

Migliore per piccoli dizionari di metadati, un pugno di locale o durante il prototipo.

</Tab>

<Tab label="Risoluzione dinamica" value="dynamic">

Con `await`, `getIntlayer` (**v9.11+**) carica solo il chunk della locale richiesta, quando l'`importMode` del dizionario è `dynamic` o `fetch`.

Risolvi il dizionario nel `loader` della route e leggilo da `loaderData` in `head`. Con `staleTime: Infinity`, il router lo risolve una volta e poi lo serve dalla sua cache.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Risolto in parallelo con le altre route corrispondenti, al di fuori del percorso critico dell'head
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // Il dizionario non cambia mai per una determinata locale: risolvi il chunk una volta
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // Il percorso per questa route

    return {
      links: [
        // Link canonico: punta alla pagina localizzata corrente
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: comunica a Google tutte le versioni localizzate
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: per gli utenti con lingue non corrispondenti
        // Definisci la locale di fallback predefinita (di solito la tua lingua principale)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head` può essere chiamato prima che il loader si risolva, quindi `loaderData` è tipizzato come possibilmente `undefined`. Mantieni l'optional chaining o restituisci un titolo di fallback.

Il prezzo è l'esperienza di sviluppo: il contenuto passa dal loader a `head` tramite `loaderData`.

> Perché non usare `await getIntlayer` in `head`? `head` viene eseguito a ogni corrispondenza di route: causerebbe richieste extra e ritarderebbe il rendering del documento, peggiorando l'**LCP**.

</Tab>

</Tabs>

#### Quale risoluzione dovrei scegliere?

|                      | Risoluzione statica        | Risoluzione dinamica                      |
| -------------------- | -------------------------- | ----------------------------------------- |
| API                  | `getIntlayer`              | `await getIntlayer` nel `loader` (v9.11+) |
| Firma di `head`      | sincrona                   | sincrona, legge `loaderData`              |
| Locali spedite       | tutte le locali dichiarate | solo la locale richiesta                  |
| Navigazioni client   | niente da risolvere        | servito dalla cache del router            |
| Developer experience | la più semplice            | contenuto passato tramite `loaderData`    |

</Step>
<Step number={14} title="Recupera la locale nelle tue server actions">

Nelle server function e negli endpoint API, `getLocale` di `intlayer` legge la locale della richiesta.

Ecco un esempio usando le server functions di TanStack Start:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Ottieni il cookie dalla richiesta (default: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Ottieni l'header dalla richiesta (default: 'x-intlayer-locale')
    // Fallback usando la negoziazione Accept-Language
    getHeader: (name) => getRequestHeader(name),
  });

  // Recupera alcuni contenuti usando getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Gestire le pagine non trovate">

Il prefisso della locale cambia il modo in cui TanStack Router attiva la pagina non trovata.

#### Comprendere la Gestione 404 di TanStack Router con i Prefissi di Localizzazione

Le route localizzate richiedono tre elementi:

1. **Rotta 404 dedicata**: Una rotta specifica per visualizzare l'interfaccia utente 404
2. **Validazione a livello di rotta**: Convalida i prefissi di locale e risponde 404 per quelli sconosciuti
3. **Rotta catch-all**: Cattura qualsiasi percorso non corrispondente all'interno del segmento di localizzazione

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// Questo crea una rotta dedicata /[locale]/404
// Viene utilizzata sia come rotta diretta che importata come componente in altri file
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// Esportato separatamente in modo che `route.tsx` possa usarlo come `notFoundComponent`
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad viene eseguito prima del rendering della rotta (sia sul server che sul client)
  // È il luogo ideale per convalidare il prefisso di localizzazione
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Non è una locale dichiarata (`/xx`, `/concept`): rispondere 404 sul posto, senza redirect
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent viene chiamato quando una rotta figlia non esiste
  // es. /en/non-existent-page attiva questo all'interno del layout /en
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// La rotta $ (splat/catch-all) corrisponde a qualsiasi percorso che non corrisponde ad altre rotte
// es. /en/some/deeply/nested/invalid/path
// Questo assicura che TUTTI i percorsi non corrispondenti all'interno di una localizzazione mostrino la pagina 404
// Senza questo, i percorsi profondi non corrispondenti potrebbero mostrare una pagina vuota o un errore
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` mostra il `notFoundComponent` del layout e invia uno stato 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Estrarre il contenuto dei tuoi componenti" isOptional={true}> isOptional={true}>

In un'app esistente non devi spostare il testo a mano.

`intlayer extract` lo estrae dai tuoi componenti e scrive un file `.content` accanto a ciascuno. Il compilatore fa lo stesso a ogni build.

- [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)
- [estrattore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)

Le opzioni sono nella sezione `compiler` di `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Resto della tua configurazione
  compiler: {
    /**
     * Indica se il compilatore deve essere abilitato.
     */
    enabled: true,

    /**
     * Indica se i componenti devono essere salvati dopo essere stati trasformati. In questo modo, il compilatore può essere eseguito solo una volta per trasformare l'app e poi rimosso.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value="Comando di estrazione">

Esegui l'estrattore per trasformare i tuoi componenti ed estrarre il contenuto

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value="Compilatore Babel">

 <Tabs>
 <Tab value='intlayer >= 9'>

> Il compilatore fa parte del plugin `intlayer()`: non c'è nulla da aggiungere.

 </Tab>
 <Tab value='intlayer < 9'>

Aggiorna il tuo `vite.config.ts` per includere il plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Poi esegui la build dell'app, o avviala in sviluppo:

```bash packageManager="npm"
npm run build # Oppure npm run dev
```

```bash packageManager="pnpm"
pnpm run build # O pnpm run dev
```

```bash packageManager="yarn"
yarn build # O yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Generare una Sitemap">

La funzione `generateSitemap` di Intlayer crea una sitemap che copre le tue route localizzate.

> Aggiunge voci `xhtml:link` (hreflang) che collegano tutte le versioni linguistiche di una pagina (`/about`, `/fr/about`, `/es/about`), così i motori di ricerca mostrano quella giusta.

Per utilizzarlo, devi prima configurare il tuo file `vite.config.ts` per abilitare il pre-rendering per i tuoi percorsi localizzati e disabilitare la generazione predefinita della sitemap di TanStack Start.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... altre importazioni

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... altri plugin
    tanstackStart({
      // ... altre configurazioni
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

Quindi, crea un percorso `src/routes/sitemap[.]xml.ts` che utilizzi la funzione `generateSitemap`:

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/react-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="Configurare TypeScript">

Includi i tipi generati per avere l'autocompletamento e gli errori di tipo sui tuoi contenuti.

`intlayer init` lo fa per te:

```json5 fileName="tsconfig.json"
{
  // ... le tue configurazioni esistenti
  include: [
    // ... i tuoi include esistenti
    ".intlayer/**/*.ts", // Includi i tipi generati automaticamente
  ],
}
```

</Step>

</Steps>

### Configurazione Git

La cartella `.intlayer` è generata dai tuoi file di contenuto, quindi tienila fuori da Git.

`intlayer init` lo fa per te:

```plaintext fileName=".gitignore"
# Ignora i file generati da Intlayer
.intlayer
```

## Estensione VS Code

Installa l'estensione Intlayer per VS Code:

- [Installa da VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 su useIntlayer in Home.tsx apre il file di contenuto home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Questa estensione fornisce:

- **Autocompletamento** per le chiavi di traduzione.
- **Rilevamento errori in tempo reale** per traduzioni mancanti.
- **Anteprime inline** dei contenuti tradotti.
- **Azioni rapide** per creare e aggiornare facilmente le traduzioni.

Per maggiori dettagli su come utilizzare l'estensione, consulta la [documentazione dell'Estensione Intlayer per VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md).

- [documentazione dell'Estensione Intlayer per VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)

## Vai oltre

I traduttori possono modificare il testo direttamente nell'app, o fuori dal codice in Intlayer Studio:

![Editor visuale: un testo selezionato nell'app, con i suoi valori in inglese, francese e spagnolo in un pannello laterale](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

## Riferimenti alla Documentazione

- [Documentazione di Intlayer](https://intlayer.org)
- [Documentazione di Tanstack Start](https://tanstack.com/start/latest)
- [hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useIntlayer.md)
- [hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/useLocale.md)
- [Dichiarazione dei Contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)
- [Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

## Domande frequenti

<FAQ>

<Question title="Quali sono le diverse soluzioni disponibili per internazionalizzare un'app TanStack Start?">

TanStack Start non include un proprio livello i18n, quindi la scelta è una libreria:

- **`i18next` / `react-i18next`** e **`react-intl`**: cataloghi di messaggi indipendenti dal framework, collegati manualmente al router.
- **`Lingui`**: messaggi ICU con un passaggio di compilazione.
- **`Intlayer`**: contenuti accanto a ogni componente o [centralizzati](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md), compilati in fase di build, con chiavi tipizzate, routing localizzato, sitemap, traduzione con IA, editor visuale e Intlayer Studio.

Su TanStack Start, la differenza sta nel routing e nel server rendering: Intlayer si integra con il router basato su file, con `head` e con il pre-rendering. Vedi [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md) e il [benchmark i18n di TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md).

- [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md)
- [benchmark i18n di TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)

</Question>
<Question title="Quanto aggiunge l'i18n alla dimensione del mio bundle TanStack Start?">

Una pagina non scarica il testo che non mostra: il compilatore sostituisce le chiamate a `useIntlayer` con le voci usate dal componente, e i [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md) le dividono per lingua. Intlayer riduce le dimensioni di bundle e pagine fino al 50%. Vedi [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) e il [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md).

- [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md)
- [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)

</Question>
<Question title="Posso migrare da `react-i18next` o `react-intl` senza riscrivere i miei componenti?">

Sì. Gli [adattatori compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) espongono la stessa API di `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` e `Lingui`, ma leggono i dizionari di Intlayer. I tuoi componenti restano come sono. Per passare a `useIntlayer` un po' alla volta, segui le [guide di migrazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration.md).

- [guida alla migrazione da react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_react-i18next_to_intlayer.md)
- [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md)
- [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>
<Question title="Posso mantenere i miei file di traduzione JSON esistenti?">

Sì. Punta una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) ai tuoi file JSON o gettext PO, e Intlayer li legge e li scrive dove sono. In v9, usa i plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md) e [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md). Anche i file `.content` si possono dividere [per lingua](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md).

- [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md)
- [plugin di sincronizzazione PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

</Question>
<Question title="Devo spostare il mio contenuto chiave per chiave?">

No. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md) estrae il testo dai tuoi componenti e scrive un file `.content` accanto a ciascuno.

Il [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) fa lo stesso a ogni build.

- [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)

Entrambi si basano sull'analisi statica: il testo che esiste solo a runtime, come i codici di errore di un'API o i campi di un CMS, va comunque dichiarato. In una codebase grande, il compilatore richiede anche alcune annotazioni per distinguere il testo visibile dalla logica come `className="active"`. Con il [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md), controlli il risultato.

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)

</Question>
<Question title="Quali strumenti di editor e agenti AI sono disponibili?">

Cinque componenti, tutti opzionali:

- **[Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)**: apre il file di contenuto di una chiave `useIntlayer`, estrae il testo di un componente ed esegue `build`, `fill` e `test`.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**: la stessa navigazione negli altri editor, con anteprima e autocompletamento delle chiavi.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)**: permette al tuo assistente IA di leggere la documentazione aggiornata e di eseguire comandi come `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**: insegnano al tuo agente IA la tua configurazione di routing e i tipi di contenuto.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/eslint.md)**: la regola `no-raw-text` segnala il testo scritto direttamente nel codice.

</Question>
<Question title="Intlayer supporta il rendering lato server e il pre-rendering in TanStack Start?">

Sì. Il contenuto viene risolto durante l'SSR, e il passo 17 pre-renderizza un documento statico per ogni route localizzata, con una sitemap localizzata.

</Question>
<Question title="Come aggiungo i tag hreflang e una sitemap localizzata?">

La funzione `generateSitemap`, in una route `src/routes/sitemap[.]xml.ts`, aggiunge voci `xhtml:link` che collegano le versioni linguistiche di ogni pagina (passo 17). Per i metadati in `head`, vedi il passo 13.

</Question>
<Question title="Devo mettere la locale nell'URL?">

No. `routing.mode` accetta `"prefix-no-default"` (il default: `/about` e `/fr/about`), `"prefix-all"`, `"no-prefix"` e `"search-params"`. Ogni lingua può anche avere [il proprio dominio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/custom_domains.md). In tutti i casi, `getMultilingualUrls` genera i link `hreflang`. Vedi la [configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

- [riferimento di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

</Question>
<Question title="Come costruisco un selettore di locale che mantiene la rotta corrente?">

`useLocale` fornisce la locale corrente, quelle disponibili e `setLocale`, che salva la scelta. Un `LocalizedLink` con la prop `locale` punta alla pagina corrente in quella lingua (passo 10).

</Question>
<Question title="Come gestisco le pagine 404 sulle rotte localizzate?">

Lo spiega il passo 15. `validatePrefix` indica se il segmento della locale è una locale dichiarata, così `/xx/about` restituisce un vero 404. Senza, il prefisso sconosciuto viene risolto e i motori di ricerca indicizzano una pagina duplicata.

</Question>
<Question title="Come traduco un'app TanStack Start automaticamente con l'AI?">

Esegui [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md). Traduce i contenuti mancanti con il tuo provider AI e la tua chiave API. In [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md), aggiungi `--git-diff` per tradurre solo ciò che è cambiato nel branch.

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)
- [integrazione CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md)

</Question>
<Question title="Intlayer supporta plurali, genere e rich text?">

Sì. Le dichiarazioni di contenuto supportano [forme plurali](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md), [contenuto basato sul genere](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md), condizioni, [inserimenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md) e [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md) per il testo lungo, con [formattatori](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/formatters.md) per numeri, date e valute.

- [forme plurali](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md)
- [contenuto basato sul genere](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md)
- [inserimenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)
- [formattatori](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/formatters.md)

</Question>
<Question title="Come possono i traduttori modificare il contenuto senza toccare il codice?">

Nell'[editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) cliccano su un testo dell'app in esecuzione, e la modifica viene scritta nei tuoi file di contenuto. In [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) il contenuto si gestisce fuori dal codice, e [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) aggiorna l'app senza deploy.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Question>
<Question title="Qual è il costo dell'editor visuale? È eccessivo se non ne ho bisogno?">

Nessuno se non attivi l'[editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md).

- [editor visuale di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

Una volta attivato, aggiunge circa 5 KB, caricati solo quando l'editor è in uso. L'interfaccia vera e propria gira in un'app separata.

</Question>
<Question title="Intlayer è gratuito e open source?">

Sì, con licenza Apache 2.0, progetti commerciali inclusi. Questo copre la libreria, la CLI, il compilatore e l'editor visuale. La versione hosted di Intlayer Studio è un servizio a pagamento opzionale, e puoi [ospitarla tu stesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).

- [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

</Question>

</FAQ>
