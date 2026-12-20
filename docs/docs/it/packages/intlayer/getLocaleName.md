---
createdAt: 2024-08-11
updatedAt: 2026-12-01
priority: 5
title: Documentazione della funzione getLocaleName | intlayer
description: "Usa getLocaleName per ottenere il nome di una locale in un'altra lingua, ad esempio «French» o «Français», per un selettore di lingua."
keywords:
  - getLocaleName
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
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "Il nome inizia sempre con una lettera maiuscola, così server e browser mostrano lo stesso testo"
  - version: 7.5.0
    date: 2025-12-18
    changes: "Aggiungere polyfills per React Native e ambienti più vecchi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizio cronologia"
author: aymericzip
---

# Documentazione: Funzione `getLocaleName` in `intlayer`

## Descrizione

La funzione `getLocaleName` restituisce il nome localizzato di una determinata località (`targetLocale`) nella località di visualizzazione (`displayLocale`). Se non viene fornito alcun `targetLocale`, restituisce il nome della `displayLocale` nella sua stessa lingua.

## Parametri

- `displayLocale: Locales`
  - **Descrizione**: La località in cui verrà visualizzato il nome della località target.
  - **Tipo**: Enum o stringa che rappresenta località valide.

- `targetLocale?: Locales`
  - **Descrizione**: La località di cui si desidera localizzare il nome.
  - **Tipo**: Opzionale. Enum o stringa che rappresenta località valide.

## Ritorna

- **Tipo**: `string`
- **Descrizione**: Il nome localizzato della `targetLocale` nella `displayLocale`, o il nome della `displayLocale` stessa se `targetLocale` non è fornito. Se non viene trovata alcuna traduzione, restituisce `"Unknown locale"`.

## Esempio di utilizzo

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Output: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Output: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.ESPANOL); // Output: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Output: "English"

getLocaleName(Locales.FRENCH); // Output: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Output: "Français"
getLocaleName(Locales.FRENCH, Locales.ESPANOL); // Output: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Output: "French"

getLocaleName(Locales.CHINESE); // Output: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Output: "Chinois"
getLocaleName(Locales.CHINESE, Locales.ESPANOL); // Output: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Output: "Chinese"

getLocaleName("unknown-locale"); // Output: "Unknown locale"
```

## Casi limite

- **Nessun `targetLocale` fornito:**
  - La funzione restituisce per default il nome proprio del `displayLocale`.
- **Maiuscole:**
  - Il nome inizia sempre con una lettera maiuscola (`"Русский"`, `"Español"`), secondo le regole della locale in cui è scritto. I motori JavaScript non concordano: V8 (Node.js, Chrome) restituisce `"русский"`, mentre JavaScriptCore (Bun, Safari) restituisce `"Русский"`. Un server e un browser con motori diversi mostrerebbero testi diversi e causerebbero un errore di idratazione.
- **Traduzioni mancanti:**
  - Se `localeNameTranslations` non contiene una voce per il `targetLocale` o per il `displayLocale` specifico, la funzione ricorre a `ownLocalesName` oppure restituisce `"Unknown locale"`.

## Polyfills per React Native e ambienti più vecchi

La funzione `getLocaleName` dipende dall'API `Intl.DisplayNames`, che non è disponibile in React Native o in ambienti JavaScript più vecchi. Se stai usando `getLocaleName` in questi ambienti, devi aggiungere polyfills.

Importa i polyfills all'inizio della tua applicazione, idealmente nel tuo file di ingresso (ad esempio, `index.js`, `App.tsx` o `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Per maggiori dettagli, consulta la [documentazione dei polyfills FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
