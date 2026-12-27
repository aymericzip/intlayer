---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: adaptador de compatibilidad para next-i18next"
description: "Conserva tu código de next-i18next y sírvelo con Intlayer: instala @intlayer/next-i18next, redirige los imports y descubre qué cambia el adaptador internamente."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renombrado a `createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Documentar la detección de idioma de `getT` en Next.js 14 y 15, y los callers de build de `getT`, `useT` y `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# @intlayer/next-i18next: adaptador de compatibilidad para next-i18next

Para un tutorial completo y detallado paso a paso, por favor consulta nuestra [Guía Completa de Migración de next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-i18next_to_intlayer.md).

- [Guía Completa de Migración de next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-i18next_to_intlayer.md)

El adaptador cubre tanto el Pages Router como el App Router, y tu código `next-i18next` se queda como está.

## Qué hacer

Para comenzar, ejecuta:

```bash
npx intlayer init --interactive
```

Esto crea el archivo de configuración requerido de Intlayer. Para cambiar a Intlayer tras bastidores, actualiza tu `next.config.ts`:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## Qué hace bajo el capó

El `createNextI18n` compone el comportamiento nativo de Next.js junto con el plugin principal `next-intlayer`, inyectando todos los alias requeridos de Webpack/Turbopack para `next-i18next`, `react-i18next` e `i18next`.

- **`serverSideTranslations` y `appWithTranslation`:** `appWithTranslation` envuelve tu `App` en `IntlayerProvider`. `serverSideTranslations` no carga ningún JSON en las props de la página, ya que los diccionarios se compilan en el build: solo devuelve la forma `_nextI18Next` que esperan tus páginas.
- **Hooks del cliente:** Delegan inmediatamente a `@intlayer/react-i18next` reteniendo todas las características de formateo, plurales y namespace anidados.
- **`getT` (App Router):** el idioma viene de la opción `lng`, luego del root param `localeParamName`, del header `headerName`, de la cookie `cookieName`, de la locale que resuelve `next-intlayer` (header `x-intlayer-locale`, cookie de locale, `Accept-Language`) y por último de `fallbackLng`. El plugin solo activa los root params donde Next.js ofrece `next/root-params`: Next.js 16, o Next.js 15 con `experimental.rootParams` / `cacheComponents`. En Next.js 14, y en 15 sin ese flag, `getT` nunca importa ese módulo, así que el build no necesita ningún apaño: pase `lng`, o deje que el proxy defina el header de locale.
- **Optimización del build:** el build conoce `getT`, `useT` y `<Trans>` de `next-i18next/server` y `next-i18next/client`, y conserva y poda sus diccionarios como con `useIntlayer`.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Sigo necesitando `public/locales` y `next-i18next.config.js` con Intlayer?">

Puedes conservar ambos. Una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) con `format: "i18next"` lee los archivos JSON de `public/locales` en tiempo de build. El plugin lee `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` e `interpolation.escapeValue` de `next-i18next.config.js` y los inserta, así que tus páginas conservan esos ajustes.

</Question>

<Question title="¿Cómo cambio el idioma en el App Router con `@intlayer/next-i18next`?">

Usa `useChangeLanguage` de `next-i18next/client`, como antes. Escribe la cookie de idioma (`i18next` por defecto), cambia el idioma del cliente y llama a `router.refresh()` para que los Server Components se vuelvan a renderizar. La URL no cambia.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="¿El adaptador de `next-i18next` funciona con Turbopack y webpack?">

Sí. `createNextI18n()` escribe los alias de `next-i18next`, `react-i18next` e `i18next` tanto en `turbopack.resolveAlias` como en el `resolve.alias` de webpack, y añade estos paquetes a `transpilePackages`. El Pages Router necesita este último paso, o Node cargaría la biblioteca original en el servidor. Tu función `webpack` existente sigue ejecutándose.

</Question>

</FAQ>
