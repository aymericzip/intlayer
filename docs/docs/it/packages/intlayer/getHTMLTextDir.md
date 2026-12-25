---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentazione della funzione getHTMLTextDir | intlayer
description: "Usa getHTMLTextDir per ottenere la direzione del testo di una locale (ltr, rtl o auto) e impostare l'attributo dir del tuo HTML."
keywords:
  - getHTMLTextDir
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
  - getHTMLTextDir
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Storia iniziale"
author: aymericzip
---

# Documentazione: Funzione `getHTMLTextDir` in `intlayer`

## Descrizione

La funzione `getHTMLTextDir` determina la direzione del testo (`ltr`, `rtl` o `auto`) in base alla locale fornita. È progettata per aiutare gli sviluppatori a impostare l'attributo `dir` in HTML per una corretta visualizzazione del testo.

## Parametri

- `locale?: Locales`
  - **Descrizione**: La stringa della locale (es. `Locales.ENGLISH`, `Locales.ARABIC`) utilizzata per determinare la direzione del testo.
  - **Tipo**: `Locales` (opzionale)

## Valore di ritorno

- **Tipo**: `Dir` (`'ltr' | 'rtl' | 'auto'`)
- **Descrizione**: La direzione del testo corrispondente alla locale:
  - `'ltr'` per lingue da sinistra a destra.
  - `'rtl'` per lingue da destra a sinistra.
  - `'auto'` se la locale non è riconosciuta.

## Esempio d'uso

### Determinare la direzione del testo

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getHTMLTextDir, Locales } from "intlayer";

getHTMLTextDir(Locales.ENGLISH); // Output: "ltr"
getHTMLTextDir(Locales.FRENCH); // Output: "ltr"
getHTMLTextDir(Locales.ARABIC); // Output: "rtl"
```

## Casi limite

- **Nessuna locale fornita:**
  - La funzione restituisce `'auto'` quando `locale` è `undefined`.

- **Locale non riconosciuta:**
  - Per le località non riconosciute, la funzione predefinisce il valore `'auto'`.

## Utilizzo nei Componenti:

La funzione `getHTMLTextDir` può essere utilizzata per impostare dinamicamente l'attributo `dir` in un documento HTML per una corretta visualizzazione del testo in base alla località.

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import type { FC, PropsWithChildren } from "react";
import { getHTMLTextDir, type Locales } from "intlayer";

export const HTMLLayout: FC<PropsWithChildren<{ locale: Locales }>> = ({
  children,
  locale,
}) => (
  <html dir={getHTMLTextDir(locale)} lang={locale}>
    <body>{children}</body>
  </html>
);
```

Nell'esempio sopra, l'attributo `dir` viene impostato dinamicamente in base alla località.
