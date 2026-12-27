---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Localización incorrecta obtenida desde la URL
description: "Corrige una locale incorrecta leída de la URL en Next.js, como «about» en lugar de «en», usando la estructura de carpetas [locale] que espera Intlayer."
keywords:
  - localización
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuración
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Localización incorrecta obtenida desde la URL

## Descripción del problema

Al intentar acceder al parámetro de localización desde la URL, podrías encontrar un problema donde el valor de la localización es incorrecto:

```js
const { locale } = await params;
console.log(locale); // devuelve "about" en lugar de la localización esperada
```

## Solución

### 1. Verificar la estructura de archivos

Asegúrate de que la ruta del enrutador de tu aplicación Next.js siga esta estructura:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Verificar la configuración del Middleware

El problema suele ocurrir cuando el middleware no está presente o no se activa. El archivo del middleware debe estar ubicado en:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

En el modo por defecto `prefix-no-default`, este middleware reescribe las rutas sin prefijo. Por ejemplo, reescribe internamente `/about` a `/en/about`.

### 3. Patrones de URL según la configuración

#### Configuración predeterminada (`routing.mode: 'prefix-no-default'`)

- Inglés: `/about`
- Francés: `/fr/about`
- Español: `/es/about`

#### Con `routing.mode: 'prefix-all'`

- Inglés: `/en/about`
- Francés: `/fr/about`
- Español: `/es/about`

#### Con `routing.mode: 'no-prefix'`

- Inglés: `/about`
- Francés: `/about`
- Español: `/about`

Para más detalles sobre estas opciones de configuración, consulte la [Documentación de Configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).
