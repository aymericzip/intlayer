---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## Qué hace bajo el capó

`@nuxtjs/i18n` envuelve `vue-i18n` mientras proporciona composables de enrutamiento específicos de Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Traducciones:** El composer de `@intlayer/vue-i18n` se encarga de ellas (formatos de `vue-i18n`, plurales con pipe, reactividad). El módulo auto-importa `useI18n()` y crea un alias para `#i18n`, pero no para `vue-i18n`: cambia esas importaciones a `@intlayer/vue-i18n`.
- **Enrutamiento:** Refleja los composables de enrutamiento utilizando los helpers de URL localizadas de Intlayer.
- **Configuración:** Los locales, el locale por defecto y el enrutamiento vienen de `intlayer.config.ts`; una clave `i18n` que quede en `nuxt.config.ts` se ignora.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo se corresponden las estrategias de `@nuxtjs/i18n` con los modos de enrutamiento de Intlayer?">

Define `routing.mode` en `intlayer.config.ts` en lugar de `strategy`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer también ofrece un modo `search-params`, que el adaptador presenta como `no_prefix`.

</Question>

<Question title="¿`defineI18nRoute` sigue funcionando para las rutas de página localizadas?">

La llamada compila pero no hace nada, así que las páginas existentes no se rompen. Declara las rutas localizadas en el ajuste `routing.rewrite` de `intlayer.config.ts`, descrito en [reescrituras de URL personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_url_rewrites.md). `useSetI18nParams()` tampoco hace nada, y los catálogos de mensajes definidos mediante `i18n.config.ts` nunca se cargan.

</Question>

<Question title="¿Puedo conservar mis archivos `locales/*.json` en Nuxt con Intlayer?">

Sí. Declara una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) con `format: "vue-i18n"` y una ruta como `./locales/${locale}.json`. Intlayer compila los archivos en diccionarios en tiempo de build y los vigila en desarrollo. Las entradas de lazy loading de la clave `i18n` de `nuxt.config.ts` ya no se leen, así que la regla las sustituye.

</Question>

</FAQ>
