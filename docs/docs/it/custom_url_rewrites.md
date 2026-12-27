---
createdAt: 2024-08-13
updatedAt: 2026-12-26
priority: 8
title: "Riscrittura degli URL: percorsi localizzati"
description: Scopri come configurare e utilizzare le riscritture URL personalizzate in Intlayer per definire percorsi specifici per lingua.
keywords:
  - Riscritture URL personalizzate
  - Routing
  - Internationalization
  - i18n
slugs:
  - doc
  - concept
  - custom_url_rewrites
history:
  - version: 8.0.0
    date: 2026-01-25
    changes: "Implementazione di riscritture URL centralizzate con formatter specifici per framework e l'hook useRewriteURL."
author: aymericzip
---

# Implementazione delle riscritture URL personalizzate

Intlayer supporta riscritture URL personalizzate, permettendoti di definire percorsi specifici per ciascuna lingua che differiscono dalla struttura standard `/locale/path`. In questo modo è possibile avere URL come `/about` per l'inglese e `/a-propos` per il francese, mantenendo però la logica interna dell'applicazione canonica.

## Configurazione

Le riscritture personalizzate vengono configurate nella sezione `routing` del file `intlayer.config.ts`, utilizzando i formatter specifici per framework.

<Tabs group='routers'>
  <Tab label="Next.js" value="nextjs">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { nextjsRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ... (altre impostazioni)
      routing: {
        mode: "prefix-no-default",
        rewrite: nextjsRewrite({
          "/[locale]/about": {
            fr: "/[locale]/a-propos",
            es: "/[locale]/acerca-de",
          },
          "/[locale]/products/[id]": {
            fr: "/[locale]/produits/[id]",
            es: "/[locale]/productos/[id]",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="React Router" value="reactrouter">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { reactRouterRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ...
      routing: {
        mode: "prefix-all",
        rewrite: reactRouterRewrite({
          "/:locale/about": {
            fr: "/:locale/a-propos",
            es: "/:locale/acerca-de",
          },
          "/:locale/products/:id": {
            fr: "/:locale/produits/:id",
            es: "/:locale/productos/:id",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="TanStack Router" value="tanstackrouter">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { tanstackRouterRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ...
      routing: {
        mode: "prefix-all",
        rewrite: tanstackRouterRewrite({
          "/$locale/about": {
            fr: "/$locale/a-propos",
            es: "/$locale/acerca-de",
          },
          "/$locale/products/$id": {
            fr: "/$locale/produits/$id",
            es: "/$locale/productos/$id",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="Vue Router" value="vuerouter">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { vueRouterRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ...
      routing: {
        mode: "prefix-all",
        rewrite: vueRouterRewrite({
          "/:locale/about": {
            fr: "/:locale/a-propos",
            es: "/:locale/acerca-de",
          },
          "/:locale/products/:id": {
            fr: "/:locale/produits/:id",
            es: "/:locale/productos/:id",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="SvelteKit" value="sveltekit">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { svelteKitRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ...
      routing: {
        mode: "prefix-all",
        rewrite: svelteKitRewrite({
          "/[locale]/about": {
            fr: "/[locale]/a-propos",
            es: "/[locale]/acerca-de",
          },
          "/[locale]/products/[id]": {
            fr: "/[locale]/produits/[id]",
            es: "/[locale]/productos/[id]",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="Solid Router" value="solidrouter">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { solidRouterRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ...
      routing: {
        mode: "prefix-all",
        rewrite: solidRouterRewrite({
          "/:locale/about": {
            fr: "/:locale/a-propos",
            es: "/:locale/acerca-de",
          },
          "/:locale/products/:id": {
            fr: "/:locale/produits/:id",
            es: "/:locale/productos/:id",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="Nuxt" value="nuxt">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { nuxtRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ...
      routing: {
        mode: "prefix-all",
        rewrite: nuxtRewrite({
          "/[locale]/about": {
            fr: "/[locale]/a-propos",
            es: "/[locale]/acerca-de",
          },
          "/[locale]/products/[id]": {
            fr: "/[locale]/produits/[id]",
            es: "/[locale]/productos/[id]",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
</Tabs>

### Formattatori disponibili

Intlayer fornisce formatter per tutti i framework più diffusi:

- `nextjsRewrite`: Per Next.js App Router. Supporta `[slug]`, `[...slug]` (1+), e `[[...slug]]` (0+).
- `svelteKitRewrite`: Per SvelteKit. Supporta `[slug]`, `[...path]` (0+), e `[[optional]]` (0-1).
- `reactRouterRewrite`: Per React Router. Supporta `:slug` e `*` (0+).
- `vueRouterRewrite`: Per Vue Router 4. Supporta `:slug`, `:slug?` (0-1), `:slug*` (0+), e `:slug+` (1+).
- `solidRouterRewrite`: Per Solid Router. Supporta `:slug` e `*slug` (0+).
- `tanstackRouterRewrite`: Per TanStack Router. Supporta `$slug` e `*` (0+).
- `nuxtRewrite`: Per Nuxt 3. Supporta `[slug]` e `[...slug]` (0+).
- `viteRewrite`: Formatter generico per qualsiasi progetto basato su Vite. Normalizza la sintassi per il proxy di Vite.

### Pattern avanzati

Intlayer normalizza internamente questi pattern in una sintassi unificata, consentendo la corrispondenza e la generazione sofisticata dei percorsi:

- **Segmenti opzionali**: `[[optional]]` (SvelteKit) o `:slug?` (Vue/React) sono supportati.
- **Catch-all (zero o più)**: `[[...slug]]` (Next.js), `[...path]` (SvelteKit/Nuxt) o `*` (React/TanStack) consentono di corrispondere a più segmenti.
- **Catch-all obbligatorio (uno o più)**: `[...slug]` (Next.js) o `:slug+` (Vue) garantiscono che sia presente almeno un segmento.

## Correzione dell'URL lato client: `useRewriteURL`

Per garantire che la barra degli indirizzi del browser rifletta sempre l'URL localizzato "pulito", Intlayer fornisce l'hook `useRewriteURL`. Questo hook aggiorna silenziosamente l'URL usando `window.history.replaceState` quando un utente arriva su un percorso canonico.

### Utilizzo nei framework

<Tabs group='framework'>
  <Tab label="Next.js" value="nextjs">

    ```tsx
    'use client';

    import { useRewriteURL } from "next-intlayer";

    const MyLayout = ({ children }) => {
      useRewriteURL(); // Corregge automaticamente /fr/about in /fr/a-propos
      return <>{children}</>;
    };
    ```

  </Tab>

  <Tab label="React Router" value="reactrouter">

    ```tsx
    'use client';

    import { useRewriteURL } from "react-intlayer";

    const MyLayout = ({ children }) => {
      useRewriteURL(); // Corregge automaticamente /fr/about in /fr/a-propos

      return <>{children}</>;
    };
    ```

  </Tab>

  <Tab label="Vue" value="vue">

    ```vue
    <script setup>
    import { useRewriteURL } from "vue-intlayer";

    useRewriteURL();
    </script>

    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx
    import { useRewriteURL } from "solid-intlayer";

    const Layout = (props) => {
      useRewriteURL();
      return <>{props.children}</>;
    };
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte
    <script>
    import { useRewriteURL } from "svelte-intlayer";

    useRewriteURL();
    </script>

    ```

  </Tab>
</Tabs>

## Integrazione del router e proxy

I proxy server-side di Intlayer (Vite e Next.js) gestiscono automaticamente le riscritture personalizzate per garantire la coerenza SEO.

1. **Riscritture interne**: quando un utente visita `/fr/a-propos`, il proxy lo mappa internamente a `/fr/about` in modo che il tuo framework corrisponda alla route corretta.
2. **Reindirizzamenti autorevoli**: se un utente digita manualmente `/fr/about`, il proxy emette un redirect 307/302 verso `/fr/a-propos`, assicurando che i motori di ricerca indicizzino solo una versione della pagina.

### Integrazione Next.js

L'integrazione con Next.js è gestita interamente tramite il middleware `intlayerProxy`.

```typescript fileName="middleware.ts"
import { intlayerProxy } from "next-intlayer/proxy";
import { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  return intlayerProxy(request);
}
```

### Integrazione con Vite

Per SolidJS, Vue e Svelte, il plugin Vite `intlayerProxy` gestisce le riscritture durante lo sviluppo.

> A partire da Intlayer v9, `intlayerProxy()` è incluso direttamente nel plugin `intlayer()` e abilitato per impostazione predefinita tramite l'opzione `routing.enableProxy` (`true` per impostazione predefinita). La registrazione separata come mostrato di seguito è ora facoltativa, viene mantenuta per la compatibilità con le versioni precedenti e per le configurazioni che necessitano di controllare l'ordine dei plugin. Impostare `routing.enableProxy: false` per rinunciare.

- [note sulla versione v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

## Caratteristiche principali

### 1. Riscritture multi-contesto

Ogni formatter genera un `RewriteObject` che contiene regole specializzate per diversi consumer:

- `url`: Ottimizzato per la generazione di URL lato client (rimuove i segmenti di locale).
- `nextjs`: Conserva `[locale]` per il middleware di Next.js.
- `vite`: Conserva `:locale` per i proxy Vite.

### 2. Normalizzazione automatica dei pattern

Intlayer normalizza internamente tutte le sintassi dei pattern (ad es., convertendo `[param]` in `:param`) in modo che il matching rimanga coerente indipendentemente dal framework di origine.

### 3. URL autorevoli per la SEO

Forzando i redirect dai percorsi canonici verso alias più "puliti" (pretty aliases), Intlayer previene problemi di contenuto duplicato e migliora la visibilità del sito.

## Utilità principali

- `getLocalizedUrl(url, locale)`: Genera un URL localizzato rispettando le regole di rewrite.
- `getCanonicalPath(path, locale)`: Risolve un URL localizzato tornando al suo percorso canonico interno.
- `getRewritePath(pathname, locale)`: Rileva se un pathname deve essere corretto nel suo alias localizzato più "pulito".

## Domande frequenti

<FAQ>

<Question title="Come traduco gli slug degli URL in Next.js, per esempio /about in /a-propos?">

Dichiara le coppie in `routing.rewrite` con `nextjsRewrite` da `intlayer/routing`, poi aggiungi `intlayerProxy` da `next-intlayer/proxy` al tuo middleware. La cartella della route mantiene il nome canonico (`app/[locale]/about`). Il proxy la serve sotto `/fr/a-propos`, e `getLocalizedUrl("/about", "fr")` genera quel link tradotto.

</Question>

<Question title="I rewrite URL di Intlayer traducono gli slug dinamici da un CMS o un database?">

No. Una regola come `/[locale]/products/[id]` traduce i segmenti fissi (`products` in `produits`) e copia invariato il valore di `[id]`. Se ogni prodotto o articolo ha uno slug diverso per lingua, memorizza quegli slug insieme ai tuoi dati e cercali nella route. Per poche pagine fisse, puoi anche dichiarare una regola letterale per pagina.

</Question>

<Question title="I tag hreflang e le sitemap usano gli URL tradotti?">

Sì. `getMultilingualUrls("/about")` applica le tue regole di rewrite a ogni locale, quindi la voce francese è `/fr/a-propos`. `generateSitemap` costruisce le alternate `hreflang` con la stessa funzione. Passa il path canonico (`/about`) a entrambi gli helper e lascia che Intlayer ricavi quelli localizzati, così i path sono dichiarati in un unico posto.

</Question>

<Question title="Gli URL tradotti funzionano in produzione con Vite?">

Sì, se un server esegue il proxy. Il plugin Vite `intlayer()` gestisce i rewrite sui server di sviluppo e di preview, e una build con `nitro/vite` include il proxy come server middleware. Sul tuo server Node.js, monta [`createIntlayerProxyHandler`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/vite-intlayer/intlayerProxy.md) da `vite-intlayer`. Un hosting puramente statico non esegue middleware, quindi configura lì i rewrite oppure fai il prerender dei path localizzati.

</Question>

</FAQ>
