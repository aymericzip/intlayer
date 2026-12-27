---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Jak dostosować listę lokalizacji?
description: "Dostosuj listę locale obsługiwanych przez Intlayer w intlayer.config.ts, w tym warianty regionalne i domyślne locale."
keywords:
  - lokalizacje
  - lista
  - intlayer
  - konfiguracja
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - lokalizacja
  - lista
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# Czy można zablokować typ języka, na przykład angielski? Dodaję angielski do moich słowników, ale nie chcę, aby angielski był jeszcze dostępny na stronie internetowej

Tak. Pomiń angielski w `internationalization.locales`: na stronie dostępne są tylko wymienione locale. Przy domyślnym `strictMode` (`inclusive`) możesz zachować tłumaczenia `en` w plikach treści.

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

lub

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

Gdy angielski będzie gotowy, dodaj `Locales.ENGLISH` z powrotem do `locales`.

Hook `useLocale` zwraca te skonfigurowane locale jako `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
