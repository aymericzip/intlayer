---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: Documentación de la función getOgLocale | intlayer
description: "Usa getOgLocale para convertir un locale como en-GB o fr al formato og:locale que exige Open Graph: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Internacionalización
  - Documentación
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Historial inicial"
author: aymericzip
---

# Documentación: Función `getOgLocale` en `intlayer`

## Descripción

La función `getOgLocale` convierte un locale en el valor de la etiqueta meta `og:locale`. Open Graph exige el formato `language_TERRITORY`: `en_GB` es válido, `en-GB` y `en` no lo son.

Cuando el locale no tiene país, la función añade el país más probable del idioma.

## Parámetros

- `locale?: LocalesValues`
  - **Descripción**: El locale que se va a convertir (por ejemplo, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Tipo**: `LocalesValues` (opcional)

## Retorna

- **Tipo**: `string`
- **Descripción**: El locale de Open Graph. Si el locale falta o no es válido, devuelve `en_US`, el valor predeterminado de Open Graph.

## Ejemplo de Uso

### Convertir locales

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Añadir los locales alternativos

`og:locale:alternate` enumera los demás idiomas de la página, en el mismo formato:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Metadata de Next.js

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## Casos Especiales

- **Idiomas hablados en varios países:**
  - Un idioma sin país recibe uno solo: `pt` devuelve `pt_BR` y `zh` devuelve `zh_CN`. Para apuntar a otro país, pasa el locale completo, como `pt-PT`.

- **Códigos propios de Open Graph:**
  - `ar` devuelve `ar_AR` y `es-419` devuelve `es_LA`.

- **Locales con un sistema de escritura:**
  - El sistema de escritura se elimina del resultado: `zh-Hant` devuelve `zh_TW`.
