---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## Qué hace bajo el capó

El wrapper del plugin `@intlayer/next-intl` proporciona alias automáticos que redireccionan todas las importaciones de `next-intl` a `@intlayer/next-intl` durante la compilación. Las importaciones que sigan como `next-intl` conservan sus tipos: cámbialas a `@intlayer/next-intl` para tipar las claves a partir de tus diccionarios.

- **Routing:** Los plurales (`=0`, `one`, `other`), select/selectordinal, `#` y los argumentos con formato (`{ts, date, long}`) funcionan: la regla de contenido los convierte en el build y el adaptador los evalúa.
- **`useTranslations`:** Sin namespace, el primer segmento de la clave indica el diccionario. Un namespace anidado (`about.counter`) se divide en un diccionario y un prefijo de clave.
- **`getTranslations`:** `t.rich()` devuelve nodos de React y `t.markup()` una cadena, ambos a partir del marcado `<tag>chunks</tag>`.
- **Middleware:** `relativeTime`, `list`, `dateTimeRange` y los demás formatters usan `Intl` nativo. Los formatos con nombre se leen de los `formats` pasados a `createFormatter`, no de tu configuración de next-intl.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)
