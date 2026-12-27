---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentazione del pacchetto angular-intlayer
description: Integrazione specifica per Angular di Intlayer, fornendo provider e servizi per applicazioni Angular.
keywords:
  - angular-intlayer
  - angular
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. Aggiunta utilità usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentazione unificata per tutte le esportazioni"
author: aymericzip
---

# Pacchetto angular-intlayer

Il pacchetto `angular-intlayer` fornisce gli strumenti necessari per integrare Intlayer nelle applicazioni Angular. Include provider e servizi per la gestione di contenuti multilingue.

## Installazione

```bash
npm install angular-intlayer
```

## Esportazioni

Import:

```tsx
import "angular-intlayer";
```

### Configurazione

| Funzione          | Descrizione                                                   |
| ----------------- | ------------------------------------------------------------- |
| `provideIntlayer` | Funzione per fornire Intlayer nella tua applicazione Angular. |

### Hooks

| Hook                   | Descrizione                                                                                                                        | Doc correlato                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Basato su `useDictionary`, ma inietta una versione ottimizzata del dizionario dalla dichiarazione generata.                        | -                                                                                                                     |
| `useDictionary`        | Elabora oggetti che assomigliano a dizionari (key, content). Gestisce le traduzioni `t()`, enumerazioni, ecc.                      | -                                                                                                                     |
| `useDictionaryAsync`   | Come `useDictionary`, ma gestisce dizionari asincroni.                                                                             | -                                                                                                                     |
| `useDictionaryDynamic` | Come `useDictionary`, ma gestisce dizionari dinamici.                                                                              | -                                                                                                                     |
| `useLocale`            | Restituisce la locale corrente e una funzione per impostarla.                                                                      | -                                                                                                                     |
| `usePathname`          | Restituisce il pathname corrente come `Signal<string>` con il segmento locale rimosso. Reattivo a `popstate` tramite `DestroyRef`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | Restituisce l'oggetto Intl per la locale corrente (`angular-intlayer/format`).                                                     | -                                                                                                                     |
| `useLoadDynamic`       | Hook per caricare dizionari dinamici.                                                                                              | -                                                                                                                     |

### HTML e Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| Funzione                            | Descrizione                                                                                                                    | Doc correlato                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | Restituisce una funzione che renderizza un nodo `html()` o `md()` per `[innerHTML]`. Qualsiasi altro valore torna come string. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | Registra i componenti dei tag personalizzati dei nodi `html()`.                                                                | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | Registra i componenti dei tag personalizzati dei nodi `md()`.                                                                  | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/angular-intlayer/useTrustedHTML.md) |

### Componenti

| Componente                                  | Descrizione                                                                            |
| ------------------------------------------- | -------------------------------------------------------------------------------------- |
| `IntlayerNodeComponent` (`<intlayer-node>`) | Renderizza un nodo di contenuto; i nodi `html()` e `md()` sono renderizzati come HTML. |
