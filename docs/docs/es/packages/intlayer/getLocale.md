---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentación de la función getLocale | intlayer
description: "Usa getLocale para detectar la locale de una petición a partir de su cookie o sus cabeceras, con respaldo a tu locale por defecto."
keywords:
  - getLocale
  - traducción
  - Intlayer
  - intlayer
  - Internacionalización
  - Documentación
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Inicialización de la documentación"
author: aymericzip
---

# Documentación de la función getLocale

La función `getLocale` detecta la locale de una petición. Lee la locale almacenada (cookie o cabecera), después `Accept-Language` y, si no, usa la locale por defecto. Para leer la locale desde una URL o una ruta, usa [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/intlayer/exports.md).

## Uso

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Salida: 'fr'
```

## Parámetros

| Parámetro   | Tipo                                            | Descripción                                              |
| ----------- | ----------------------------------------------- | -------------------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Lee una cabecera de la petición por su nombre. Opcional. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Lee una cookie de la petición por su nombre. Opcional.   |

## Devuelve

Una `Promise` que resuelve la locale detectada, o la locale por defecto.
