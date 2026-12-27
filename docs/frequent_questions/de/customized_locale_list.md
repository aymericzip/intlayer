---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Wie kann man die Liste der Sprachen anpassen?
description: "Passen Sie die Liste der von Intlayer unterstützten Locales in intlayer.config.ts an, inklusive regionaler Varianten und Standard-Locale."
keywords:
  - locales
  - liste
  - intlayer
  - konfiguration
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - sprache
  - liste
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# Ist es möglich, einen Sprachtyp wie Englisch zu blockieren? Ich füge Englisch in meine Wörterbücher ein, möchte Englisch aber noch nicht auf der Webseite verfügbar machen

Ja. Lassen Sie Englisch aus `internationalization.locales` weg: Nur die aufgeführten Locales sind auf der Website verfügbar. Mit dem Standard-`strictMode` (`inclusive`) können Sie die `en`-Übersetzungen in Ihren Content-Dateien behalten.

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

oder

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const allLocales = [Locales.FRENCH, Locales.SPANISH, Locales.ENGLISH];

const config: IntlayerConfig = {
  internationalization: {
    locales: allLocales.filter((locale) => locale !== Locales.ENGLISH),
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

Sobald Englisch bereit ist, fügen Sie `Locales.ENGLISH` wieder zu `locales` hinzu.

Der Hook `useLocale` gibt diese konfigurierten Locales als `availableLocales` zurück:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
