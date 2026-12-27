---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Pacchetto solid-intlayer
description: Integrazione specifica per Solid di Intlayer, che fornisce provider e hook per applicazioni Solid.
keywords:
  - solid-intlayer
  - solidjs
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - solid-intlayer
  - exports
history:
  - version: 9.8.2
    date: 2026-11-18
    changes: "Documentare il supporto a Solid 1 e Solid 2"
  - version: 10.0.0
    date: 2026-06-23
    changes: "Aggiungi l'utilità usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentazione unificata per tutte le esportazioni"
author: aymericzip
---

# Pacchetto solid-intlayer

Il pacchetto `solid-intlayer` fornisce gli strumenti necessari per integrare Intlayer nelle applicazioni Solid. Include provider e hook per la gestione dei contenuti multilingue.

Supporta Solid 1.9 e Solid 2 dallo stesso package: la versione di `solid-js` installata viene rilevata a runtime, quindi non serve alcuna configurazione.

## Installazione

```bash
npm install solid-intlayer
```

## Esportazioni

### Provider

Importazione:

```tsx
import "solid-intlayer";
```

| Componente         | Descrizione                                                                             | Documento correlato                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider` | Il provider principale che avvolge la tua applicazione e fornisce il contesto Intlayer. | [IntlayerProvider](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/solid-intlayer/IntlayerProvider.md) |

### Hooks

Importazione:

```tsx
import "solid-intlayer";
```

| Hook                   | Descrizione                                                                                                                            | Documento correlato                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Basato su `useDictionary`, ma inietta una versione ottimizzata del dizionario dalla dichiarazione generata.                            | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/solid-intlayer/useIntlayer.md)     |
| `useDictionary`        | Elabora oggetti che assomigliano a dizionari (chiave, contenuto). Gestisce le traduzioni `t()`, le enumerazioni, ecc.                  | -                                                                                                                       |
| `useDictionaryAsync`   | Stesso di `useDictionary`, ma gestisce dizionari asincroni.                                                                            | -                                                                                                                       |
| `useDictionaryDynamic` | Stesso di `useDictionary`, ma gestisce dizionari dinamici.                                                                             | -                                                                                                                       |
| `useLocale`            | Restituisce la locale corrente e una funzione per impostarla.                                                                          | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/solid-intlayer/useLocale.md)         |
| `usePathname`          | Restituisce il percorso (pathname) corrente come `Accessor<string>` con il segmento locale rimosso. Reattivo a `popstate`.             | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/solid-intlayer/usePathname.md)     |
| `useRewriteURL`        | Hook lato client per gestire le riscritture degli URL. Aggiorna automaticamente l'URL se esiste una regola di riscrittura localizzata. | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/solid-intlayer/useRewriteURL.md) |
| `useIntl`              | Restituisce l'oggetto Intl per la locale corrente (`solid-intlayer/format`).                                                           | -                                                                                                                       |
| `useLoadDynamic`       | Hook per caricare dizionari dinamici.                                                                                                  | -                                                                                                                       |
| `t`                    | Seleziona il contenuto in base alla locale corrente.                                                                                   | [translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md)                  |

### Componenti

Importazione:

```tsx
import "solid-intlayer/markdown";
```

| Componente         | Descrizione                                     |
| ------------------ | ----------------------------------------------- |
| `MarkdownProvider` | Provider per il contesto di rendering Markdown. |
