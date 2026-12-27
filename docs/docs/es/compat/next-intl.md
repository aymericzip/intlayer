---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: adaptador de compatibilidad para next-intl"
description: "Conserva tu código de next-intl y sírvelo con Intlayer: instala @intlayer/next-intl, redirige los imports y descubre qué cambia el adaptador internamente."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renombrado a `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# @intlayer/next-intl: adaptador de compatibilidad para next-intl

Para un tutorial completo y detallado paso a paso, por favor consulta nuestra [Guía Completa de Migración de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md).

- [Guía Completa de Migración de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md)

Pasar de `next-intl` a Intlayer conserva el enrutamiento y la sintaxis de tu aplicación.

## Qué hacer

Ejecuta el siguiente comando en tu repositorio:

```bash
npx intlayer init --interactive
```

Esto creará un `intlayer.config.ts`. En tu `next.config.ts`, usa el wrapper del plugin para inyectar sin problemas los aliases de `next-intl` hacia `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Qué hace bajo el capó

El wrapper del plugin `@intlayer/next-intl` proporciona alias automáticos que redireccionan todas las importaciones de `next-intl` a `@intlayer/next-intl` durante la compilación. Las importaciones que sigan como `next-intl` conservan sus tipos: cámbialas a `@intlayer/next-intl` para tipar las claves a partir de tus diccionarios.

- **Routing:** Los plurales (`=0`, `one`, `other`), select/selectordinal, `#` y los argumentos con formato (`{ts, date, long}`) funcionan: la regla de contenido los convierte en el build y el adaptador los evalúa.
- **`useTranslations`:** Sin namespace, el primer segmento de la clave indica el diccionario. Un namespace anidado (`about.counter`) se divide en un diccionario y un prefijo de clave.
- **`getTranslations`:** `t.rich()` devuelve nodos de React y `t.markup()` una cadena, ambos a partir del marcado `<tag>chunks</tag>`.
- **Middleware:** `relativeTime`, `list`, `dateTimeRange` y los demás formatters usan `Intl` nativo. Los formatos con nombre se leen de los `formats` pasados a `createFormatter`, no de tu configuración de next-intl.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿El middleware de next-intl sigue funcionando con Intlayer?">

Sí. El `createMiddleware` del adaptador ejecuta el proxy de Intlayer y además escribe la cookie `NEXT_LOCALE`. El argumento `routing` se acepta pero se ignora: los idiomas, el idioma por defecto y el modo de URL vienen de `intlayer.config.ts`, así que decláralos ahí. Si defines tu propio `routing.storage`, sustituye al valor `NEXT_LOCALE` por defecto del plugin.

</Question>

<Question title="¿Puedo conservar mis archivos `messages/en.json` de next-intl?">

Sí. Declara una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) con `format: "next-intl"`, que interpreta placeholders ICU como `{count, plural, one {# item} other {# items}}`. Con un archivo por idioma, cada clave de primer nivel es un namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="¿Por qué no se comprueban los tipos de mis claves de `useTranslations` después de migrar desde next-intl?">

El plugin crea el alias de `next-intl` a `@intlayer/next-intl` solo en tiempo de build, y TypeScript no sigue los alias del bundler. Un archivo que sigue importando desde `next-intl` conserva los tipos originales. Cambia el import a `@intlayer/next-intl` (o `@intlayer/next-intl/server`) para comprobar los namespaces y las claves contra tus diccionarios de Intlayer.

</Question>

</FAQ>
