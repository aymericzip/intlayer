---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: ¿Cómo personalizar la lista de locales?
description: "Personaliza la lista de locales que admite Intlayer en intlayer.config.ts, incluidas las variantes regionales y la locale por defecto."
keywords:
  - locales
  - lista
  - intlayer
  - configuración
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - locale
  - lista
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# ¿Es posible bloquear un tipo de idioma, como inglés? Estoy agregando inglés en mis diccionarios pero no quiero que el inglés esté disponible en el sitio web todavía

Sí. Deja el inglés fuera de `internationalization.locales`: solo los idiomas listados están disponibles en el sitio web. Con el `strictMode` por defecto (`inclusive`), puedes conservar las traducciones `en` en tus archivos de contenido.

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

o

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

Cuando el inglés esté listo, vuelve a añadir `Locales.ENGLISH` a `locales`.

El hook `useLocale` devuelve estos idiomas configurados como `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
