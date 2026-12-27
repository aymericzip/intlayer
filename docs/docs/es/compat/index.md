---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Adaptadores de compatibilidad de Intlayer para bibliotecas i18n"
description: "Migra tu solución i18n existente a Intlayer sin fricciones usando adaptadores de compatibilidad."
keywords:
  - compat
  - migración
  - internacionalización
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# Adaptadores de Compatibilidad de Intlayer

Intlayer ofrece **adaptadores de compatibilidad** para las bibliotecas i18n más populares, para que puedas migrar una aplicación grande sin reescribirla.

Estos paquetes adaptadores exponen la **misma API pública exacta** que tus bibliotecas i18n existentes, pero delegan todo el trabajo de traducción a Intlayer en tiempo de ejecución.

## Cómo funciona

Cuando usas un adaptador de compatibilidad, no necesitas reescribir las importaciones de tu aplicación ni cambiar cómo usas tus hooks de traducción y componentes. En su lugar, los plugins del empaquetador de Intlayer identifican automáticamente tus importaciones existentes con los paquetes de compatibilidad de Intlayer.

Por ejemplo, un desarrollador reemplaza `import { useTranslation } from 'react-i18next'` con `import { useTranslation } from '@intlayer/react-i18next'` (hecho automáticamente mediante el plugin del empaquetador), y la aplicación continúa funcionando con traducciones servidas ahora desde diccionarios de Intlayer. Las claves también se tipan a partir de tus diccionarios de Intlayer cuando importas desde el paquete `@intlayer/*`: TypeScript no sigue el alias del bundler.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## Adaptadores de Compatibilidad Disponibles

Elige tu biblioteca existente a continuación para ver cómo migrar sin problemas:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/lingui.md)

Las guías paso a paso están listadas en la [visión general de la migración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration.md).

## Preguntas frecuentes

<FAQ>

<Question title="¿Los adaptadores de compatibilidad de Intlayer solo funcionan con Vite?">

No. `next-intl` y `next-i18next` incluyen un plugin de Next.js, `@nuxtjs/i18n` se sustituye por un módulo de Nuxt, y `ngx-translate` tiene un plugin de esbuild para la Angular CLI además del de Vite. En otros entornos, puedes renombrar los imports al paquete `@intlayer/*` y añadir el plugin de Intlayer de tu bundler, como se describe en las [guías de migración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration.md). Con Astro, `astro-intlayer/compat` exporta una integración por adaptador.

</Question>

<Question title="¿Qué diferencia hay entre un adaptador de compatibilidad y una migración completa a Intlayer?">

Un adaptador de compatibilidad mantiene tus llamadas actuales, como `t()` o `<FormattedMessage>`, y las sirve desde diccionarios de Intlayer. Una migración completa reemplaza esas llamadas por `useIntlayer` y mueve el contenido a archivos `.content.ts` junto a tus componentes. Puedes empezar con el adaptador y convertir un componente cada vez.

</Question>

<Question title="¿Tengo que convertir mis archivos JSON de traducción para usar un adaptador de compatibilidad?">

No. Una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) apunta Intlayer a tus archivos de mensajes existentes y declara su `format`: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` o `po`. Intlayer los compila en diccionarios en tiempo de build, así que tus traductores pueden seguir trabajando en los mismos archivos.

</Question>

</FAQ>
