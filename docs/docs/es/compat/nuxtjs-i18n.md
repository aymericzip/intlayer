---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n: adaptador de compatibilidad para @nuxtjs/i18n"
description: "Conserva tu código de @nuxtjs/i18n y sírvelo con Intlayer: instala @intlayer/nuxtjs-i18n, redirige los imports y descubre qué cambia el adaptador internamente."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: adaptador de compatibilidad para @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` es un módulo de Nuxt que sustituye a `@nuxtjs/i18n` para pasar tu aplicación a Intlayer.

## Qué hacer

Para inicializar el proyecto, ejecuta:

```bash
npx intlayer init --interactive
```

Esto crea `intlayer.config.ts`. Después, sustituye `@nuxtjs/i18n` por `@intlayer/nuxtjs-i18n` en el array `modules` de `nuxt.config.ts`.

## Qué hace bajo el capó

`@nuxtjs/i18n` envuelve `vue-i18n` mientras proporciona composables de enrutamiento específicos de Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Traducciones:** El composer de `@intlayer/vue-i18n` se encarga de ellas (formatos de `vue-i18n`, plurales con pipe, reactividad). El módulo auto-importa `useI18n()` y crea un alias para `#i18n`, pero no para `vue-i18n`: cambia esas importaciones a `@intlayer/vue-i18n`.
- **Enrutamiento:** Refleja los composables de enrutamiento utilizando los helpers de URL localizadas de Intlayer.
- **Configuración:** Los locales, el locale por defecto y el enrutamiento vienen de `intlayer.config.ts`; una clave `i18n` que quede en `nuxt.config.ts` se ignora.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)
