---
createdAt: 2026-01-22
updatedAt: 2026-12-25
priority: 5
title: Documentazione della funzione getLocalizedPath | intlayer
description: "Usa getLocalizedPath per trasformare un percorso interno nella sua forma localizzata, applicando le regole di riscrittura e il prefisso di locale."
keywords:
  - getLocalizedPath
  - traduzione
  - Intlayer
  - intlayer
  - Internazionalizzazione
  - Documentazione
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocalizedPath
history:
  - version: 8.0.0
    date: 2026-01-22
    changes: "Implement custom URL rewrites"
author: aymericzip
---

# Documentazione: Funzione `getLocalizedPath` in `intlayer`

## Descrizione

La funzione `getLocalizedPath` risolve un percorso canonico (percorso interno dell'applicazione) nella sua equivalente localizzata in base alla locale fornita e alle regole di riscrittura. È particolarmente utile per generare URL SEO-friendly che variano in base alla lingua.

È la controparte relativa di [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getLocalizedUrl.md): per un input relativo su un solo dominio, entrambe restituiscono lo stesso valore. A differenza di `getLocalizedUrl`, non restituisce mai un URL assoluto: una locale servita dal proprio dominio produce un percorso senza prefisso. Un input assoluto è accettato, ma l'origine viene scartata; restano solo percorso, query string e hash.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getLocalizedUrl.md)

**Caratteristiche principali:**

- Supporta parametri di route dinamiche usando la sintassi `[param]`.
- Risolve i percorsi in base alle regole di riscrittura personalizzate definite nella tua configurazione.
- Applica il prefisso di locale della modalità di routing configurata (`prefix-no-default`, `prefix-all`, …).
- Gestisce automaticamente il fallback al percorso canonico se non viene trovata una regola di riscrittura per la locale specificata.
- Restringe il tipo di ritorno: un percorso letterale si risolve nel letterale localizzato in fase di compilazione.

## Firma della funzione

```typescript
getLocalizedPath(
  canonicalPath: string,     // Obbligatorio
  locale?: Locales,          // Opzionale
  options?: {                // Opzionale
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
    rewrite?: RoutingConfig['rewrite'];
  }
): string
```

## Parametri

### Parametri obbligatori

- `canonicalPath: string`
  - **Descrizione**: Il percorso interno dell'applicazione (es., `/about`, `/product/[id]`).
  - **Tipo**: `string`
  - **Obbligatorio**: Sì

### Parametri opzionali

- `locale?: Locales`
  - **Description**: La locale target per la quale il percorso dovrebbe essere localizzato.
  - **Type**: `Locales`
  - **Default**: La locale predefinita della configurazione del tuo progetto.

- `options?: object`
  - **Description**: Override di routing. Ogni voce usa per default la configurazione del progetto.
  - **Type**: `object`

  - `options.locales?: Locales[]`: locales supportate. **Default**: `configuration.internationalization.locales`
  - `options.defaultLocale?: Locales`: la locale predefinita. **Default**: `configuration.internationalization.defaultLocale`
  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`: come appare la locale nel percorso. **Default**: `configuration.routing.mode`
  - `options.rewrite?: RoutingConfig['rewrite']`: regole di riscrittura personalizzate. **Default**: `configuration.routing.rewrite`

## Restituisce

- **Tipo**: `string`
- **Descrizione**: Il percorso localizzato per la locale specificata.

Il tipo è ristretto dalle regole di riscrittura dichiarate nella tua configurazione, quindi l'editor mostra il percorso risolto anziché una semplice `string`:

```typescript codeFormat="typescript"
// Configurazione: mode 'prefix-no-default', defaultLocale 'en',
//                { '/about': { fr: '/a-propos' }, '/product/[id]': { fr: '/produit/[id]' } }
const about = getLocalizedPath("/about", Locales.FRENCH);
//    ^? '/fr/a-propos'
const product = getLocalizedPath("/product/123", Locales.FRENCH);
//    ^? '/fr/produit/123'
const contact = getLocalizedPath("/contact", Locales.FRENCH);
//    ^? '/fr/contact'  (nessuna regola di riscrittura corrisponde, viene applicato solo il prefisso)
const home = getLocalizedPath("/", Locales.FRENCH);
//    ^? '/fr'
```

Lo stesso narrowing fluisce in [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getLocalizedUrl.md), che applica le regole di riscrittura prima di prefissare la locale.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getLocalizedUrl.md)

Due to que i casi rimangono allargati a `string`, perché non possono essere risolti al momento della compilazione:

- un percorso che non è un string literal (ad es. uno costruito da una variabile);
- un percorso che corrisponde a una regola usando un parametro multi-segmento o opzionale (`[...slug]`, `[[...slug]]`, `:param?`).

## Esempio d'uso

### Uso base (con configurazione)

Se hai configurato riscritture personalizzate in `intlayer.config.ts`:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// Configuration: { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about", Locales.FRENCH);
// Output: "/a-propos"

getLocalizedPath("/about", Locales.ENGLISH);
// Output: "/about"
```

### Utilizzo con Rotte Dinamiche

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// Configuration: { '/product/[id]': { en: '/product/[id]', fr: '/produit/[id]' } }
getLocalizedPath("/product/123", Locales.FRENCH);
// Output: "/produit/123"
```

### Regole di Riscrittura Manuale

Puoi anche passare regole di riscrittura manuali alla funzione:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

const manualRules = {
  "/contact": {
    en: "/contact-us",
    fr: "/contactez-nous",
  },
};

getLocalizedPath("/contact", Locales.FRENCH, { rewrite: manualRules });
// Output: "/fr/contactez-nous"
```

### Omissione della Locale

Quando non viene fornita alcuna locale, il percorso viene localizzato per la locale predefinita configurata:

```typescript codeFormat="typescript"
import { getLocalizedPath } from "intlayer";

// Configuration: defaultLocale = Locales.ENGLISH, { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about");
// Output: "/about"
```

## Funzioni correlate

- [`getCanonicalPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getCanonicalPath.md)
- [`getPathWithoutLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getPathWithoutLocale.md)
- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getLocalizedUrl.md)
