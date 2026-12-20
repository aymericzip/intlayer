---
createdAt: 2024-08-11
updatedAt: 2026-12-01
priority: 5
title: Documentación de la función getLocaleName | intlayer
description: "Usa getLocaleName para obtener el nombre de una locale en otro idioma, por ejemplo «French» o «Français», para un selector de idioma."
keywords:
  - getLocaleName
  - traducción
  - Intlayer
  - intlayer
  - Internacionalización
  - Documentación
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
    changes: "El nombre siempre empieza con mayúscula para que el servidor y el navegador muestren el mismo texto"
  - version: 7.5.0
    date: 2025-12-18
    changes: "Agregar polyfills para React Native y entornos más antiguos"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Documentación: Función `getLocaleName` en `intlayer`

## Descripción

La función `getLocaleName` devuelve el nombre localizado de un locale dado (`targetLocale`) en el locale de visualización (`displayLocale`). Si no se proporciona un `targetLocale`, devuelve el nombre del `displayLocale` en su propio idioma.

## Parámetros

- `displayLocale: Locales`
  - **Descripción**: El locale en el que se mostrará el nombre del locale objetivo.
  - **Tipo**: Enum o cadena que representa locales válidos.

- `targetLocale?: Locales`
  - **Descripción**: El locale cuyo nombre se desea localizar.
  - **Tipo**: Opcional. Enum o cadena que representa locales válidos.

## Retorna

- **Tipo**: `string`
- **Descripción**: El nombre localizado del `targetLocale` en el `displayLocale`, o el propio nombre del `displayLocale` si no se proporciona `targetLocale`. Si no se encuentra una traducción, devuelve `"Unknown locale"`.

## Ejemplo de uso

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Salida: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Salida: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.ESPANOL); // Salida: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Salida: "English"

getLocaleName(Locales.FRENCH); // Salida: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Salida: "Français"
getLocaleName(Locales.FRENCH, Locales.ESPANOL); // Salida: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Salida: "French"

getLocaleName(Locales.CHINESE); // Salida: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Salida: "Chinois"
getLocaleName(Locales.CHINESE, Locales.ESPANOL); // Salida: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Salida: "Chinese"

getLocaleName("unknown-locale"); // Salida: "Unknown locale"
```

## Casos Especiales

- **No se proporciona `targetLocale`:**
  - La función devuelve por defecto el propio nombre del `displayLocale`.
- **Mayúsculas:**
  - El nombre siempre empieza con mayúscula (`"Русский"`, `"Español"`), según las reglas de mayúsculas de la locale en la que está escrito. Los motores de JavaScript no coinciden aquí: V8 (Node.js, Chrome) devuelve `"русский"` mientras que JavaScriptCore (Bun, Safari) devuelve `"Русский"`. Un servidor y un navegador con motores distintos mostrarían un texto diferente y provocarían un error de hidratación.
- **Traducciones faltantes:**
  - Si `localeNameTranslations` no contiene una entrada para el `targetLocale` o el `displayLocale` específico, la función recurre al `ownLocalesName` o devuelve `"Unknown locale"`.

## Polyfills para React Native y entornos más antiguos

La función `getLocaleName` depende de la API `Intl.DisplayNames`, que no está disponible en React Native o entornos JavaScript más antiguos. Si estás usando `getLocaleName` en estos entornos, necesitas agregar polyfills.

Importa los polyfills temprano en tu aplicación, idealmente en tu archivo de entrada (por ejemplo, `index.js`, `App.tsx`, o `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Para más detalles, consulta la [documentación de polyfills de FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
