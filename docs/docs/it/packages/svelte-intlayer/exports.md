---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentazione del pacchetto svelte-intlayer
description: Integrazione specifica per Svelte di Intlayer, che fornisce funzioni di setup e store per applicazioni Svelte.
keywords:
  - svelte-intlayer
  - svelte
  - internazionalizzazione
  - i18n
slugs:
  - doc
  - packages
  - svelte-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Il secondo argomento di ogni hook di lettura può essere una funzione che restituisce la locale o il selettore"
  - version: 10.0.0
    date: 2026-06-23
    changes: "Aggiunta dell'utilità usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentazione unificata per tutte le esportazioni"
author: aymericzip
---

# Pacchetto svelte-intlayer

Il pacchetto `svelte-intlayer` fornisce gli strumenti necessari per integrare Intlayer nelle applicazioni Svelte. Include funzioni di setup e store per gestire contenuti multilingue.

## Installazione

```bash
npm install svelte-intlayer
```

## Esportazioni

### Configurazione

Importazione:

```tsx
import "svelte-intlayer";
```

| Funzione        | Descrizione                                                      |
| --------------- | ---------------------------------------------------------------- |
| `setupIntlayer` | Funzione per configurare Intlayer nella tua applicazione Svelte. |

### Store

Importa:

```tsx
import "svelte-intlayer";
```

| Store           | Descrizione                                              |
| --------------- | -------------------------------------------------------- |
| `intlayerStore` | Svelte store che contiene lo stato corrente di Intlayer. |

### Hooks (Contesto)

Importa:

```tsx
import "svelte-intlayer";
```

| Funzione               | Descrizione                                                                                                                                | Doc correlata                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `useIntlayer`          | Basato su `useDictionary`, ma inietta una versione ottimizzata del dizionario dalla dichiarazione generata.                                | -                                                                                                                        |
| `useDictionary`        | Elabora oggetti che assomigliano a dizionari (key, content). Gestisce le traduzioni `t()`, le enumerazioni, ecc.                           | -                                                                                                                        |
| `useDictionaryAsync`   | Come `useDictionary`, ma gestisce dizionari asincroni.                                                                                     | -                                                                                                                        |
| `useDictionaryDynamic` | Come `useDictionary`, ma gestisce dizionari dinamici.                                                                                      | -                                                                                                                        |
| `useLocale`            | Restituisce la locale corrente e una funzione per impostarla.                                                                              | -                                                                                                                        |
| `usePathname`          | Restituisce il pathname corrente come store `Readable<string>` con il segmento della locale rimosso. Reattivo a `popstate`.                | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/svelte-intlayer/usePathname.md)     |
| `useRewriteURL`        | Funzione lato client per gestire le riscritture degli URL. Aggiorna automaticamente l'URL se esiste una regola di riscrittura localizzata. | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/svelte-intlayer/useRewriteURL.md) |
| `useIntl`              | Restituisce l'oggetto Intl per la locale corrente (`svelte-intlayer/format`).                                                              | -                                                                                                                        |

> Il secondo argomento di `useIntlayer` e `useDictionary` può essere una funzione che restituisce la locale o il selettore: Svelte la chiama nel suo scope reattivo. Vedi [Selettore reattivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md).

### Markdown

Importazione:

```tsx
import "svelte-intlayer/markdown";
```

| Funzione              | Descrizione                                                                |
| --------------------- | -------------------------------------------------------------------------- |
| `setIntlayerMarkdown` | Funzione per impostare il contesto Markdown nella tua applicazione Svelte. |
