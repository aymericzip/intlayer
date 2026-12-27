---
createdAt: 2024-08-11
updatedAt: 2026-12-25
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

La funzione `getLocaleName` restituisce il nome di una località (`displayLocale`) scritto nella lingua di `targetLocale`. Senza `targetLocale`, il nome è scritto nella lingua di `displayLocale`.

## Parametri

- `displayLocale: Locales`
  - **Descrizione**: La località di cui si vuole il nome.
  - **Tipo**: Enum o stringa che rappresenta località valide.

- `targetLocale?: Locales`
  - **Descrizione**: La località nella cui lingua è scritto il nome.
  - **Tipo**: Opzionale. Enum o stringa che rappresenta località valide.

## Ritorna

- **Tipo**: `string`
- **Descrizione**: Il nome di `displayLocale` scritto nella lingua di `targetLocale`, o nella propria lingua se `targetLocale` non è fornito. Restituisce `"Unknown locale"` solo se il motore non restituisce alcun nome.

## Esempio di utilizzo

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Output: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Output: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // Output: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Output: "English"

getLocaleName(Locales.FRENCH); // Output: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Output: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // Output: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Output: "French"

getLocaleName(Locales.CHINESE); // Output: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Output: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // Output: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Output: "Chinese"

getLocaleName("unknown-locale"); // Output: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## Casi limite

- **Nessun `targetLocale` fornito:**
  - La funzione restituisce per default il nome proprio del `displayLocale`.
- **Maiuscole:**
  - Il nome inizia sempre con una lettera maiuscola (`"Русский"`, `"Español"`), secondo le regole della locale in cui è scritto. I motori JavaScript non concordano: V8 (Node.js, Chrome) restituisce `"русский"`, mentre JavaScriptCore (Bun, Safari) restituisce `"Русский"`. Un server e un browser con motori diversi mostrerebbero testi diversi e causerebbero un errore di idratazione.
- **Traduzioni mancanti:**
  - I nomi provengono dai dati `Intl.DisplayNames` del motore. Quando non ha un nome per un codice, restituisce il codice stesso.

## Polyfills per React Native e ambienti più vecchi

La funzione `getLocaleName` dipende dall'API `Intl.DisplayNames`, che non è disponibile in React Native o in ambienti JavaScript più vecchi. Se stai usando `getLocaleName` in questi ambienti, devi aggiungere polyfills.

Importa i polyfills all'inizio della tua applicazione, idealmente nel tuo file di ingresso (ad esempio, `index.js`, `App.tsx` o `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Per maggiori dettagli, consulta la [documentazione dei polyfills FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
