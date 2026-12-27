---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Come personalizzare la lista delle localizzazioni?
description: "Personalizza l'elenco delle locale supportate da Intlayer in intlayer.config.ts, incluse le varianti regionali e la locale predefinita."
keywords:
  - localizzazioni
  - lista
  - intlayer
  - configurazione
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - localizzazione
  - lista
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# È possibile bloccare un tipo di lingua, come l'inglese? Sto aggiungendo l'inglese nei miei dizionari ma non voglio che l'inglese sia ancora disponibile sul sito web

Sì. Escludi l'inglese da `internationalization.locales`: sul sito sono disponibili solo le locale elencate. Con lo `strictMode` predefinito (`inclusive`) puoi mantenere le traduzioni `en` nei tuoi file di contenuto.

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

oppure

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

Quando l'inglese è pronto, aggiungi di nuovo `Locales.ENGLISH` a `locales`.

L'hook `useLocale` restituisce queste locale configurate come `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
