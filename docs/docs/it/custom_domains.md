---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "Domini personalizzati: un dominio per locale"
description: Impara come configurare il routing delle locale basato su dominio in Intlayer per servire diverse locale da hostname dedicati.
keywords:
  - Domini personalizzati
  - Routing di dominio
  - Routing
  - Internazionalizzazione
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "Il tipo restituito da getLocalizedUrl e getLocalizedPath viene ristretto in base a routing.domains, e la sitemap emette alternate che tengono conto dei domini."
  - version: 8.7.0
    date: 2026-04-03
    changes: "Aggiunta del routing delle locale basato su dominio tramite la configurazione routing.domains."
author: aymericzip
---

# Domini personalizzati

Intlayer supporta il routing delle locale basato su dominio, permettendoti di servire locale specifiche da hostname dedicati. Ad esempio, i visitatori cinesi possono essere indirizzati a `intlayer.zh` invece di `intlayer.org/zh`.

## Come funziona

La mappa `domains` in `routing` associa ogni locale a un hostname. Intlayer utilizza questa mappa in due posti:

1. **Generazione di URL** (`getLocalizedUrl`): quando la locale di destinazione si trova su un dominio _diverso_ dalla pagina corrente, viene restituito un URL assoluto (es. `https://intlayer.zh/about`). Quando entrambi i domini corrispondono, viene restituito un URL relativo (es. `/fr/about`).
2. **Proxy del server** (Next.js & Vite): le richieste in entrata vengono reindirizzate o riscritte in base al dominio su cui arrivano.

### Domini esclusivi vs condivisi

- **Dominio esclusivo** - solo una locale è mappata su quell'hostname (es. `zh → intlayer.zh`). Il dominio stesso identifica la locale, quindi nessun prefisso di locale viene aggiunto al percorso. `https://intlayer.zh/about` serve contenuti in cinese.
- **Dominio condiviso** - più locale sono mappate sullo stesso hostname (es. sia `en` che `fr` sono mappate su `intlayer.org`). Si applica il normale routing basato sui prefissi. `intlayer.org/fr/about` serve contenuti in francese.

## Configurazione

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // Dominio condiviso - en e fr usano il routing dei prefissi su intlayer.org
      en: "intlayer.org",
      // Dominio esclusivo - zh ha il suo hostname dedicato, nessun prefisso /zh/ necessario
      zh: "intlayer.zh",
    },
  },
};

export default config;
```

Le locale non elencate in `domains` continuano a utilizzare il routing standard basato sui prefissi senza alcun override del dominio.

## Generazione di URL

### Locale sullo stesso dominio (URL relativo)

```ts
// Pagina corrente: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about"  (locale predefinita, nessun prefisso)
```

### Locale su un dominio diverso (URL assoluto)

```ts
// Pagina corrente: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.zh/about"  (dominio esclusivo, nessun prefisso /zh/)
```

### Servire dal proprio dominio della locale

```ts
// Pagina corrente: intlayer.zh/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.zh" });
// → "/about"  (già sul dominio corretto - URL relativo)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.zh" });
// → "https://intlayer.org/fr/about"  (link tra domini verso intlayer.org)
```

### Rilevamento automatico del dominio corrente

`currentDomain` è facoltativo. Quando omesso, `getLocalizedUrl` lo risolve in questo ordine:

1. L'hostname di un URL di input assoluto (es. `https://intlayer.org/about` → `intlayer.org`).
2. `window.location.hostname` negli ambienti browser.
3. Se nessuno è disponibile (SSR, generazione statica), viene restituito l'URL assoluto sul dominio del locale: è il fallback sicuro. Un URL relativo non sarebbe affidabile: il prefisso di un locale con dominio esclusivo è già stato rimosso, quindi porterebbe al locale sbagliato sul dominio che serve la pagina.

```ts
// Browser - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.zh/about"  (rilevato automaticamente dalla finestra)

// Da un URL assoluto - dominio rilevato automaticamente
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.zh/about"
```

### `getMultilingualUrls` con domini

`getMultilingualUrls` chiama `getLocalizedUrl` per ogni locale, quindi produce un mix di URL relativi e assoluti a seconda del dominio del chiamante:

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.zh/about",
// }
```

Questi URL assoluti sono pronti per essere utilizzati nei tag `<link rel="alternate" hreflang="...">` per la SEO.

## Type Inference

`routing.domains` è serializzato nella augmentation del modulo generato, quindi
`getLocalizedUrl` e `getLocalizedPath` restringono il loro tipo di ritorno all'URL esatto
che una locale instradata su dominio risolve, la soppressione del prefisso inclusa.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.zh' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.zh/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (mai un origin, e nessun prefisso /zh/)
```

Il tipo URL è l'**unione** dei due valori che la funzione può ritornare: l'URL
assoluto sul dominio della locale, e quello relativo che ritorna quando la
pagina in rendering vive già su quel dominio. `getLocalizedPath` non ha tale
ambiguità - non emette mai un origin - quindi rimane un singolo literal.

Le locale che condividono un dominio mantengono il loro prefisso normale nel tipo come bene:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> Rigenera i tipi (`npx intlayer build`, o qualsiasi esecuzione dev server) dopo
> aver modificato `routing.domains` - il restringimento proviene dal
> `__RoutingRegistry` generato, non dal file di configurazione stesso.

## Comportamento del Proxy

### Next.js

Il middleware `intlayerProxy` gestisce automaticamente il routing di dominio. Aggiungilo al tuo `middleware.ts`:

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**Redirect** - la richiesta arriva sul dominio sbagliato per un determinato prefisso di locale:

```
GET intlayer.org/zh/about
→ 307 https://intlayer.zh/about
```

**Rewrite** - la richiesta arriva sul dominio esclusivo della locale senza un prefisso:

```
GET intlayer.zh/about
→ rewrite su /zh/about  (solo routing interno di Next.js, l'URL rimane pulito)
```

### Vite

Il plugin Vite `intlayerProxy` applica la stessa logica durante lo sviluppo:

> A partire da Intlayer v9, `intlayerProxy()` è incluso direttamente nel plugin `intlayer()` e abilitato per impostazione predefinita attraverso l'opzione `routing.enableProxy` (`true` per impostazione predefinita). Registrarlo separatamente come mostrato di seguito è ora facoltativo, viene mantenuto per la compatibilità con le versioni precedenti e per le configurazioni che necessitano di controllare l'ordine dei plugin. Impostare `routing.enableProxy: false` per disabilitarlo.

- [note di rilascio v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/releases/v9.md)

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

> **Nota**: Nello sviluppo locale di solito ti trovi su `localhost`, quindi i reindirizzamenti tra domini punteranno ai domini live piuttosto che a un'altra porta locale. Utilizza una sostituzione nel file hosts (es. `127.0.0.1 intlayer.zh`) o un reverse proxy se hai bisogno di testare il routing multi-dominio localmente.

## Selettore della locale (Locale Switcher)

L'hook `useLocale` di `next-intlayer` gestisce automaticamente la navigazione consapevole del dominio. Quando un utente passa a una locale su un dominio diverso, l'hook esegue una navigazione di pagina completa (`window.location.href`) invece di un push del router lato client, perché il router di Next.js non può attraversare le origini.

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

Nessuna configurazione extra è richiesta - `useLocale` rileva internamente `window.location.hostname` e decide tra `router.replace` (stesso dominio) e `window.location.href` (dominio diverso).

## SEO: link alternativi `hreflang`

Il routing basato su dominio è comunemente usato insieme a `hreflang` per dire ai motori di ricerca quale URL indicizzare per ogni lingua. Usa `getMultilingualUrls` per generare il set completo di URL alternativi:

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // es. "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

Questo produce:

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.zh/" />
```

## Utility di base

| Utility                                           | Descrizione                                                                                                     |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `getLocalizedUrl(url, locale, { currentDomain })` | Restituisce un URL relativo o assoluto a seconda che la locale di destinazione sia sul dominio corrente o meno. |
| `getMultilingualUrls(url, { currentDomain })`     | Restituisce una mappa degli URL localizzati per locale, mescolando relativi e assoluti secondo necessità.       |
| `getPrefix(locale, { domains })`                  | Restituisce un prefisso vuoto per le locale con dominio esclusivo, altrimenti il prefisso normale.              |
| `getLocalizedPath(path, locale, { domains })`     | Restituisce il percorso servito sul dominio del locale, senza prefisso, mai un origin.                          |
| `generateSitemap(entries, { domains })`           | Emette alternate `hreflang` che puntano al dominio di ciascun locale.                                           |

## Domande frequenti

<FAQ>

<Question title="Posso usare sottodomini come fr.example.com per ogni lingua in Intlayer?">

Sì. Ogni valore di `routing.domains` è un hostname, quindi un sottodominio funziona come un dominio separato. Con `{ en: "example.com", fr: "fr.example.com" }`, le pagine francesi sono servite da `fr.example.com` senza il prefisso `/fr`, perché quell'hostname appartiene a una sola locale. Punta ogni sottodominio alla stessa applicazione, e il proxy di Intlayer legge la locale dall'hostname della richiesta.

</Question>

<Question title="Per un sito multilingue è meglio usare domini separati, sottodomini o sottocartelle?">

Intlayer supporta tutte e tre le soluzioni. Le sottocartelle (`/fr/about`) sono il default e richiedono un solo hostname. I sottodomini (`fr.example.com`) e i domini nazionali (`example.fr`) passano da `routing.domains` e richiedono la configurazione di DNS e hosting per ogni hostname. I motori di ricerca accettano ogni layout quando le pagine dichiarano le alternate `hreflang`. Puoi anche combinarli: assegna a una locale il proprio dominio e tieni le altre sui prefissi. Vedi [configurazione del routing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

</Question>

<Question title="La lingua scelta da un utente viene mantenuta tra i domini delle diverse locale?">

Con il routing a prefisso, un dominio associato a una sola locale decide da sé: `intlayer.zh/about` serve il cinese, qualunque locale fosse stata memorizzata prima. I browser limitano inoltre cookie e `localStorage` al proprio host, quindi una scelta salvata su `intlayer.org` non è leggibile su `intlayer.zh`. Usa un locale switcher che rimandi al dominio di destinazione, cosa che `useLocale` di `next-intlayer` fa per te.

</Question>

</FAQ>
